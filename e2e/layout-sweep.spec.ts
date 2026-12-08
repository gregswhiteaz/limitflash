import { expect, test, type Page } from '@playwright/test';
import { createElement, Fragment, type ComponentType } from 'react';
import {
  ANSWER_NAMES,
  chartAnswerText,
  legalAnswers,
  type Answer,
} from '../src/core/answer/answer';
import { readCell } from '../src/core/chart/full-ring';
import { HAND_CLASSES } from '../src/core/chart/hand-class';
import type { HandClass } from '../src/core/chart/hand-class';
import type { Situation, SpotId } from '../src/core/chart/chart';
import type { DealtAdvancedCard } from '../src/core/deal/advanced-card';
import { DRILLABLE_SPOTS } from '../src/core/deal/advanced-deal';
import { dealBasicCard } from '../src/core/deal/basic-deal';
import { dealableSpots } from '../src/core/deal/level-deal';
import { spotText } from '../src/core/deck/deck-summary';
import { gradeAdvanced, gradeBasic, type Grade } from '../src/core/grade/grade';
import { levelUnlockedText } from '../src/core/level/level';
import { createRandom } from '../src/core/random/random';
import { advancedReason, basicReason } from '../src/core/reason/reason';
import { buildAnswerRecord, type AnswerRecord } from '../src/core/record/answer-record';
import { TIER_NAMES, tierOf } from '../src/core/tier/tier';
import { ACTION_FIXTURES, LAYOUT_FIXTURES } from '../src/ui/advanced-fixtures';
import { AdvancedCardView, AdvancedFeedback } from '../src/ui/AdvancedDrill';
import { BasicCardView } from '../src/ui/BasicDrill';
import { PlayingCard } from '../src/ui/cards/PlayingCard';
import { DeckComplete, DeckProgress, DeckSummary, EndDeck } from '../src/ui/deck-view';
import { Feedback } from '../src/ui/Feedback';
import { SEVEN_STUB_ROUTES } from '../src/ui/stub-routes';
import { Home } from '../src/ui/Home';
import { hrefFor, ROUTES, type RouteEntry } from '../src/ui/routes';
import { UpdateNoticeContext } from '../src/ui/UpdateNotice';
import { LESSON_FIXTURES } from '../src/ui/advanced-fixtures';
import { expectNoAxeViolations, expectNoAxeViolationsOnScreens } from './support/axe';
import { homeFixtureHtml, screenFixtureHtml } from './support/home-fixture';
import { seedAnswers } from './support/seed-answers';
import { seedUnreadableProgress, withoutIndexedDB } from './support/storage-faults';
import {
  expectDrillCardFits,
  expectInView,
  expectNoHorizontalScroll,
  expectOnlyDrillMotion,
  expectOnlyOrigin,
  expectTouchTargets,
  expectTouchTargetsOnScreens,
  recordRequestOrigins,
  routeScreens,
  type SweepScreen,
} from './support/layout';
import { spotJustification } from '../src/core/chart/chart';
import { FULL_RING_CHART } from '../src/core/chart/full-ring';

// TASK-8.3: the drillable spot with the longest justification text (today BB blind-defence-early).
const LONGEST_JUSTIFICATION_SPOT = DRILLABLE_SPOTS.reduce((a, b) =>
  spotJustification(FULL_RING_CHART, b).length > spotJustification(FULL_RING_CHART, a).length
    ? b
    : a,
);

// Shared layout sweep (REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-049.1).
// Each story adds one SWEEP_STATES entry per new screen or state it ships. `open` navigates and sets up the
// state, then waits until it is visible. Set `drillCard: true` for states that must fit 375 x 667 without
// vertical scrolling.
// `check` runs extra state-specific checks after the shared ones.
// TASK-2.12: a touch-target test also opens Home and every ROUTES screen at 375 x 667, so a new ROUTES line is checked.
// TASK-2.13: an axe test opens Home and every ROUTES screen in Chromium and WebKit, so a new ROUTES line is scanned.

/**
 * TASK-7.4: a deck summary page of 20 records. 'wrong': each record is Advanced, in the drillable spot with the
 * longest spotText, with the hand and Wrong answer that give the longest chart text there. 'correct': 20 Basic
 * records answered with the hand's tier.
 */
async function openDeckSummaryFixture(page: Page, kind: 'wrong' | 'correct'): Promise<void> {
  const record = (
    hand: HandClass,
    i: number,
    spot: SpotId | null,
    answer: Parameters<typeof buildAnswerRecord>[0]['answer'],
  ) =>
    buildAnswerRecord({
      mode: spot === null ? 'basic' : 'advanced',
      hand,
      cards: dealBasicCard(createRandom(i), hand).cards,
      spot,
      answer,
      answerMs: 1000 + i * 100,
      answeredAt: 0,
      deckId: 'deck-0-0',
      lessonId: null,
    });
  let records: AnswerRecord[];
  if (kind === 'wrong') {
    const spot = dealableSpots([1, 2, 3, 4, 5, 6]).reduce((a, b) =>
      spotText(b).length > spotText(a).length ? b : a,
    );
    let longest: { hand: HandClass; answer: Answer; text: string } | undefined;
    for (const hand of HAND_CLASSES) {
      const answer = legalAnswers(spot).find((a) => gradeAdvanced(spot, hand, a).grade === 'wrong');
      const text = chartAnswerText(spot, readCell(spot.seat, spot.situation, hand));
      if (answer !== undefined && (longest === undefined || text.length > longest.text.length)) {
        longest = { hand, answer, text };
      }
    }
    if (longest === undefined) throw new Error('No Wrong answer in the longest spot');
    const { hand, answer } = longest;
    records = Array.from({ length: 20 }, (_, i) => record(hand, i, spot, answer));
  } else {
    records = HAND_CLASSES.slice(0, 20).map((hand, i) => record(hand, i, null, tierOf(hand)));
  }
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        createElement(DeckSummary, {
          answered: 20,
          total: 20,
          records,
          // Server-rendered: the handler never runs.
          onAnother: (): void => undefined,
        }),
      ),
    ),
  );
  await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Another deck' })).toBeVisible();
}

/** TASK-7.4 A-8: both summary actions sit in the first 667 px at 375 px wide. */
async function expectActionsInFirstScreen(page: Page, name: string): Promise<void> {
  const original = page.viewportSize();
  try {
    await page.setViewportSize({ width: 375, height: 667 });
    for (const action of [
      page.getByRole('button', { name: 'Another deck' }),
      page.getByRole('link', { name: 'Home', exact: true }),
    ]) {
      const box = await action.boundingBox();
      expect(box, name).not.toBeNull();
      expect((box?.y ?? Infinity) + (box?.height ?? 0), name).toBeLessThanOrEqual(667);
    }
  } finally {
    if (original !== null) await page.setViewportSize(original);
  }
}

interface SweepState {
  readonly name: string;
  readonly open: (page: Page) => Promise<void>;
  readonly drillCard?: boolean;
  readonly check?: (page: Page, name: string) => Promise<void>;
}

/** The Advanced drill screen for one fixture card (TASK-5.7 A-2): the back link and the card, with the real app.css. */
async function openAdvancedFixture(
  page: Page,
  card: DealtAdvancedCard,
  line: string,
): Promise<void> {
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        createElement(AdvancedCardView, { card }),
      ),
    ),
  );
  await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
  await expect(page.locator('[data-part="action-line"]')).toHaveText(line);
  await expect(page.locator('ul[aria-label="Table"] li')).toHaveCount(9);
  const answers = page.getByRole('group', { name: 'Your action' }).getByRole('button');
  await expect(answers).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(answers.nth(i)).toBeVisible();
  }
}

/**
 * A feedback fixture page (TASK-6.2): `row` is the longest-line Advanced card answered Fold with the row feedback;
 * `stacked` is the Basic-style feedback with its two lines. Waits for the status and Continue.
 */
async function openFeedbackFixture(
  page: Page,
  layout: 'row' | 'stacked',
  grade: Grade,
): Promise<void> {
  // Server-rendered: the handler never runs.
  const onContinue = (): void => undefined;
  const body =
    layout === 'row'
      ? [
          createElement(AdvancedCardView, {
            key: 'card',
            card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
            pick: 'fold',
          }),
          createElement(Feedback, { key: 'feedback', grade, lines: [], layout, onContinue }),
        ]
      : [
          createElement('h1', { key: 'h1' }, 'Basic drill'),
          createElement(Feedback, {
            key: 'feedback',
            grade,
            lines: [
              { label: 'Your pick', value: 'Strong' },
              { label: "Hand's tier", value: 'Premium' },
            ],
            onContinue,
          }),
        ];
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        ...body,
      ),
    ),
  );
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
}

const FEEDBACK_GRADES: readonly { grade: Grade; text: string; icon: string }[] = [
  { grade: { grade: 'correct', major: false }, text: 'Correct', icon: 'Tick' },
  { grade: { grade: 'acceptable', major: false }, text: 'Acceptable', icon: 'Tilde' },
  { grade: { grade: 'wrong', major: true }, text: 'Wrong — Major', icon: 'Cross' },
];

/** TASK-6.2 AC#4, AC#5: every grade on both layouts passes axe and still reads by word and icon in greyscale. */
async function checkFeedbackGrades(page: Page, name: string): Promise<void> {
  const seen: Record<string, { backgrounds: string[]; paths: string[] }> = {};
  for (const layout of ['row', 'stacked'] as const) {
    const backgrounds: string[] = [];
    const paths: string[] = [];
    for (const { grade, text, icon } of FEEDBACK_GRADES) {
      const label = `${name} (${layout}, ${text})`;
      await openFeedbackFixture(page, layout, grade);
      try {
        await expectNoAxeViolations(page);
      } catch (error) {
        throw new Error(`axe on ${label}:\n${(error as Error).message}`, { cause: error });
      }
      const status = page.getByRole('status');
      backgrounds.push(await status.evaluate((el) => getComputedStyle(el).backgroundColor));
      paths.push((await status.locator('svg path').getAttribute('d')) ?? '');
      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      await expect(status, label).toHaveText(text);
      await expect(status, label).toBeVisible();
      await expect(status.getByRole('img', { name: icon }), label).toBeVisible();
    }
    expect(new Set(backgrounds).size, `${name} (${layout}) colours`).toBe(3);
    expect(new Set(paths).size, `${name} (${layout}) icons`).toBe(3);
    seen[layout] = { backgrounds, paths };
  }
  expect(seen.row, `${name}: row and stacked match`).toEqual(seen.stacked);
}

/** The first longest Advanced reason over every drillable spot and hand (TASK-6.3). */
function longestReason(): string {
  let longest = '';
  for (const spot of DRILLABLE_SPOTS) {
    for (const hand of HAND_CLASSES) {
      const reason = advancedReason(spot, hand, readCell(spot.seat, spot.situation, hand));
      if (reason.length > longest.length) longest = reason;
    }
  }
  return longest;
}

/** TASK-6.3: the longest-line Advanced card answered Fold, with the row feedback and the longest reason. */
async function openReasonFixture(page: Page): Promise<void> {
  const reason = longestReason();
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        createElement(AdvancedCardView, {
          card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
          pick: 'fold',
        }),
        createElement(Feedback, {
          grade: { grade: 'wrong', major: true },
          lines: [],
          layout: 'row',
          reason,
          // Server-rendered: the handler never runs.
          onContinue: (): void => undefined,
        }),
      ),
    ),
  );
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
  await expect(page.locator('[data-part="reason"]')).toBeVisible();
}

/** The first longest Chart line text over every drillable spot and hand (TASK-6.5). */
function longestChartAnswerText(): string {
  let longest = '';
  for (const spot of DRILLABLE_SPOTS) {
    for (const hand of HAND_CLASSES) {
      const text = chartAnswerText(spot, readCell(spot.seat, spot.situation, hand));
      if (text.length > longest.length) longest = text;
    }
  }
  return longest;
}

/** TASK-6.5: the reason fixture plus the "Your answer" and "Chart" lines with the longest chart text. */
async function openAnswerLinesFixture(page: Page): Promise<void> {
  const reason = longestReason();
  const chart = longestChartAnswerText();
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        createElement(AdvancedCardView, {
          card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
          pick: 'fold',
        }),
        createElement(Feedback, {
          grade: { grade: 'wrong', major: true },
          lines: [
            { label: 'Your answer', value: 'Fold' },
            { label: 'Chart', value: chart },
          ],
          layout: 'row',
          reason,
          // Server-rendered: the handler never runs.
          onContinue: (): void => undefined,
        }),
      ),
    ),
  );
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
  await expect(page.locator('[data-part="reason"]')).toBeVisible();
  await expect(page.locator('dl.feedback-lines')).toBeVisible();
}

/** TASK-6.6: the Basic card of the first longest Basic reason, answered Premium, with the stacked feedback. */
async function openBasicReasonFixture(page: Page): Promise<void> {
  let hand = HAND_CLASSES[0] as string;
  for (const candidate of HAND_CLASSES) {
    if (basicReason(candidate).length > basicReason(hand).length) hand = candidate;
  }
  const reason = basicReason(hand);
  const { cards } = dealBasicCard(createRandom(1), hand);
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        createElement('h1', null, 'Basic drill'),
        createElement(
          'ul',
          { className: 'hole-cards', 'aria-label': 'Hole cards' },
          cards.map((card, i) =>
            createElement('li', { key: i }, createElement(PlayingCard, { card })),
          ),
        ),
        createElement(Feedback, {
          grade: gradeBasic(hand, 'premium'),
          lines: [
            { label: 'Your pick', value: 'Premium' },
            { label: "Hand's tier", value: TIER_NAMES[tierOf(hand)] },
          ],
          reason,
          // Server-rendered: the handler never runs.
          onContinue: (): void => undefined,
        }),
      ),
    ),
  );
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  await expect(page.locator('dl.feedback-lines')).toBeVisible();
  await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
  await expect(page.locator('[data-part="reason"]')).toBeVisible();
}

/** TASK-3.2: lesson 1's 5th practice card of the first longest Basic reason, answered Premium. */
async function openPracticeReasonFixture(page: Page): Promise<void> {
  let hand = HAND_CLASSES[0] as string;
  for (const candidate of HAND_CLASSES) {
    if (basicReason(candidate).length > basicReason(hand).length) hand = candidate;
  }
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        createElement('h1', null, 'Hand tiers practice'),
        createElement('p', { className: 'lesson-position' }, '5 / 5'),
        createElement(BasicCardView, {
          card: dealBasicCard(createRandom(1), hand),
          pick: 'premium',
          // Server-rendered: the handlers never run.
          onAnswer: (): void => undefined,
          onContinue: (): void => undefined,
        }),
      ),
    ),
  );
  await expect(page.getByText('5 / 5')).toBeVisible();
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  await expect(page.locator('dl.feedback-lines')).toBeVisible();
  await expect(page.locator('[data-part="reason"]')).toHaveText(basicReason(hand));
  await expect(page.locator('[data-part="reason"]')).toBeVisible();
}

/** TASK-3.6: opens the lesson `button` on Learn and steps to its last page, which offers Start practice. */
async function openLessonLastPage(page: Page, button: string, title: string): Promise<void> {
  await page.goto('/');
  await page.getByRole('link', { name: 'Learn' }).click();
  await page.getByRole('button', { name: button }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  const next = page.getByRole('button', { name: 'Next' });
  const position = page.getByText(/^\d+ \/ \d+$/);
  for (let clicks = 0; clicks < 5 && (await next.count()) > 0; clicks++) {
    const before = await position.textContent();
    await next.click();
    await expect(position).not.toHaveText(before ?? '');
  }
  await expect(next).toHaveCount(0);
  await expect(page.getByText('4 / 4')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Previous' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'All lessons' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start practice' })).toBeVisible();
}

/** TASK-3.6: the first longest text over every unopened drillable spot and hand. */
function longestUnopened(text: (spot: SpotId, hand: HandClass) => string): string {
  let longest = '';
  for (const spot of DRILLABLE_SPOTS.filter((s) => s.situation === 'unopened')) {
    for (const hand of HAND_CLASSES) {
      const t = text(spot, hand);
      if (t.length > longest.length) longest = t;
    }
  }
  return longest;
}

/** TASK-3.7: the first longest advancedReason over the drillable spots in `situations` and every hand. */
function longestReasonIn(situations: readonly Situation[]): string {
  let longest = '';
  for (const spot of DRILLABLE_SPOTS.filter((s) => situations.includes(s.situation))) {
    for (const hand of HAND_CLASSES) {
      const t = advancedReason(spot, hand, readCell(spot.seat, spot.situation, hand));
      if (t.length > longest.length) longest = t;
    }
  }
  return longest;
}

/** TASK-3.7: a lesson practice screen for `card` — back link, h1 `title`, `position`, AdvancedCardView (no heading);
 *  when `pick` is set, the real AdvancedFeedback with grade wrong/major. Asserts the single h1 and the position;
 *  answered: status, Continue, the reason = advancedReason(card) and the feedback lines exactly
 *  ['Your answer', ANSWER_NAMES[pick], 'Chart', chartAnswerText(card)]; unanswered: 9 table seats and every legal
 *  answer visible. */
async function openLessonFeedbackFixture(
  page: Page,
  title: string,
  card: DealtAdvancedCard,
  position: string,
  pick?: Answer,
): Promise<void> {
  // Server-rendered: the handler never runs.
  const onContinue = (): void => undefined;
  await page.setContent(
    screenFixtureHtml(
      createElement(
        Fragment,
        null,
        createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
        createElement('h1', null, title),
        createElement('p', { className: 'lesson-position' }, position),
        createElement(AdvancedCardView, { card, heading: null, pick }),
        pick === undefined
          ? null
          : createElement(AdvancedFeedback, {
              card,
              pick,
              grade: { grade: 'wrong', major: true },
              onContinue,
            }),
      ),
    ),
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText([title]);
  await expect(page.getByText(position)).toBeVisible();
  if (pick === undefined) {
    await expect(page.locator('ul[aria-label="Table"] li')).toHaveCount(9);
    const answers = page.getByRole('group', { name: 'Your action' });
    for (const answer of legalAnswers(card.spot)) {
      await expect(answers.getByRole('button', { name: ANSWER_NAMES[answer] })).toBeVisible();
    }
    return;
  }
  const { spot, hand } = card;
  const cell = readCell(spot.seat, spot.situation, hand);
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  await expect(page.locator('dl.feedback-lines')).toBeVisible();
  await expect(page.locator('dl.feedback-lines dt, dl.feedback-lines dd')).toHaveText([
    'Your answer',
    ANSWER_NAMES[pick],
    'Chart',
    chartAnswerText(spot, cell),
  ]);
  await expect(page.locator('[data-part="reason"]')).toHaveText(advancedReason(spot, hand, cell));
  await expect(page.locator('[data-part="reason"]')).toBeVisible();
}

/** TASK-3.6, re-pinned in TASK-3.7: lesson 3's 5th practice card (SB unopened Q8s) answered Fold, with the
 *  real AdvancedFeedback and the longest unopened reason. */
async function openLessonAdvancedFeedbackFixture(page: Page): Promise<void> {
  const reason = longestUnopened((spot, hand) =>
    advancedReason(spot, hand, readCell(spot.seat, spot.situation, hand)),
  );
  await openLessonFeedbackFixture(
    page,
    'Folded to you practice',
    LESSON_FIXTURES['SB unopened Q8s'],
    '5 / 5',
    'fold',
  );
  await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
}

/**
 * TASK-6.14: sets the viewport to `width` x 667 (the caller restores it) and reports the cells with a marker, the
 * `parts` of the dealt cell whose text is not clear of its marker, every hand whose `parts[0]` text is not clear
 * when it is the only marked cell, and the #app-root bottom. "Clear" is TASK-6.13's §5 rule.
 */
async function markerAt(
  page: Page,
  width: number,
  parts: readonly string[],
): Promise<{
  marked: (string | null)[];
  dealt: string[];
  hands: (string | null)[];
  bottom: number;
}> {
  await page.setViewportSize({ width, height: 667 });
  return page.evaluate((parts) => {
    const unclear = (td: Element, part: string): boolean => {
      const text = td.querySelector(part)?.firstChild;
      if (!text) return true;
      const range = document.createRange();
      range.selectNodeContents(text);
      const t = range.getBoundingClientRect();
      const c = td.getBoundingClientRect();
      const style = getComputedStyle(td);
      const bars = [
        ...style.boxShadow.matchAll(/-?[\d.]+px (-?[\d.]+)px [\d.]+px [\d.]+px inset/g),
      ].map((m) => Math.abs(parseFloat(m[1] ?? '0')));
      const ring = style.outlineStyle === 'none' ? 0 : parseFloat(style.outlineWidth);
      const vertical = Math.max(ring, ...bars);
      const inside =
        t.left >= c.left && t.right <= c.right && t.top >= c.top && t.bottom <= c.bottom;
      const clear =
        vertical > 0 &&
        t.top >= c.top + vertical &&
        t.bottom <= c.bottom - vertical &&
        t.left >= c.left + ring &&
        t.right <= c.right - ring;
      return !(inside && clear);
    };
    const cells = [...document.querySelectorAll('.chart-grid tbody td')];
    const marked = cells
      .filter((td) => {
        const style = getComputedStyle(td);
        return style.boxShadow !== 'none' || style.outlineStyle !== 'none';
      })
      .map((td) => td.getAttribute('data-hand'));
    const real = document.querySelector('.chart-grid td[data-highlight]');
    if (!real) throw new Error('No marked cell');
    const dealt = parts.filter((part) => unclear(real, part));
    const value = real.getAttribute('data-highlight') ?? '';
    const first = parts[0] ?? '';
    const hands: (string | null)[] = [];
    real.removeAttribute('data-highlight');
    try {
      for (const td of cells) {
        td.setAttribute('data-highlight', value);
        if (unclear(td, first)) hands.push(td.getAttribute('data-hand'));
        td.removeAttribute('data-highlight');
      }
    } finally {
      real.setAttribute('data-highlight', value);
    }
    return {
      marked,
      dealt,
      hands,
      bottom: document.getElementById('app-root')?.getBoundingClientRect().bottom ?? Infinity,
    };
  }, parts);
}

const SWEEP_STATES: readonly SweepState[] = [
  {
    name: 'Home',
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
    },
    // TASK-9.7 AC#1, AC#4: a fresh install shows the rank Novice, in view with every entry at each width.
    check: async (page, name) => {
      const rank = page.locator('strong[data-part="rank"]');
      await expect(rank, name).toHaveText('Novice');
      await expect(rank, name).toBeVisible();
      await expectInView(page, 'strong[data-part="rank"]', name);
      await expectInView(page, 'nav[aria-label="Activities"] a', name);
      // TASK-9.8 AC#6: the best rank Novice beside it, in view.
      await expect(page.locator('strong[data-part="best-rank"]'), name).toHaveText('Novice');
      await expectInView(page, 'strong[data-part="best-rank"]', name);
    },
  },
  {
    name: 'Home, Start here',
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await expect(page.getByText('Start here', { exact: true })).toBeVisible();
    },
    check: async (page, name) => {
      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const learn = page
        .getByRole('navigation', { name: 'Activities' })
        .getByRole('link', { name: 'Learn', exact: true });
      const item = page
        .getByRole('listitem')
        .filter({ has: page.getByRole('link', { name: 'Learn', exact: true }) });
      await expect(item.getByText('Start here', { exact: true }), name).toBeVisible();
      await expect(learn, name).toHaveAccessibleDescription('Start here');
      await expectInView(page, 'nav[aria-label="Activities"] a', name);
    },
  },
  {
    name: 'Basic drill card',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    },
  },
  {
    name: 'Basic drill graded',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      await page.getByRole('button', { name: 'Premium' }).click();
      await expect(page.getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    },
  },
  {
    // Test-only stub screens (TASK-2.9 D-1): the real Home and app.css with all seven REQ-010.1 entries.
    name: 'Home with seven stub activities',
    open: async (page) => {
      await page.setContent(homeFixtureHtml(SEVEN_STUB_ROUTES));
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await expect(page.locator('nav[aria-label="Activities"]').getByRole('link')).toHaveText([
        'Learn',
        'Basic drill',
        'Advanced drill',
        'Focus drill',
        'Chart',
        'Progress',
        'Settings',
      ]);
      // TASK-9.7 AC#4: the rank stays in view at every width beside the widest Home entry list.
      await expect(page.locator('strong[data-part="rank"]')).toHaveText('Novice');
      await expectInView(page, 'strong[data-part="rank"]', 'Home with seven stub activities');
      // TASK-9.8: the best rank stays in view beside it.
      await expectInView(page, 'strong[data-part="best-rank"]', 'Home with seven stub activities');
    },
    check: (page, name) => expectInView(page, 'nav[aria-label="Activities"] a', name),
  },
  {
    name: "Progress couldn't be loaded",
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await seedUnreadableProgress(page);
      await page.reload();
      await expect(
        page.getByRole('heading', { level: 1, name: "Your progress couldn't be loaded" }),
      ).toBeVisible();
    },
  },
  {
    name: 'Reset progress confirmation',
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await seedUnreadableProgress(page);
      await page.reload();
      await page.getByRole('button', { name: 'Reset' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Reset progress?' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Reset' })).toBeVisible();
    },
  },
  {
    name: "Home, progress won't be saved",
    open: async (page) => {
      await withoutIndexedDB(page);
      await page.goto('/');
      await expect(page.getByText("Progress won't be saved on this device")).toBeVisible();
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
    },
  },
  {
    name: "Basic drill graded, progress won't be saved",
    drillCard: true,
    open: async (page) => {
      await withoutIndexedDB(page);
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      await page.getByRole('button', { name: 'Premium' }).click();
      await expect(page.locator('#app-root').getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    },
  },
  {
    name: 'Learn',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Learn' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
      await expect(page.getByRole('button', { name: '1 Hand tiers' })).toBeVisible();
    },
  },
  {
    name: 'Hand tiers page 1',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Learn' }).click();
      await page.getByRole('button', { name: '1 Hand tiers' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Hand tiers' })).toBeVisible();
      await expect(page.getByText(/^1 \/ [3-6]$/)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Previous' })).toHaveCount(0);
    },
  },
  {
    name: 'Hand tiers page 2',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Learn' }).click();
      await page.getByRole('button', { name: '1 Hand tiers' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Hand tiers' })).toBeVisible();
      await page.getByRole('button', { name: 'Next' }).click();
      await expect(page.getByText(/^2 \/ [3-6]$/)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Previous' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
    },
  },
  {
    name: 'Hand tiers last page',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Learn' }).click();
      await page.getByRole('button', { name: '1 Hand tiers' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Hand tiers' })).toBeVisible();
      const next = page.getByRole('button', { name: 'Next' });
      const position = page.getByText(/^\d+ \/ \d+$/);
      for (let clicks = 0; clicks < 5 && (await next.count()) > 0; clicks++) {
        const before = await position.textContent();
        await next.click();
        // Wait for the page change so the next count sees the new controls.
        await expect(position).not.toHaveText(before ?? '');
      }
      await expect(next).toHaveCount(0);
      await expect(page.getByText(/^([3-6]) \/ \1$/)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Previous' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'All lessons' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start practice' })).toBeVisible();
    },
  },
  {
    name: 'Hand tiers practice card',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Learn' }).click();
      await page.getByRole('button', { name: '1 Hand tiers' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Hand tiers' })).toBeVisible();
      const next = page.getByRole('button', { name: 'Next' });
      const position = page.getByText(/^\d+ \/ \d+$/);
      for (let clicks = 0; clicks < 5 && (await next.count()) > 0; clicks++) {
        const before = await position.textContent();
        await next.click();
        await expect(position).not.toHaveText(before ?? '');
      }
      await page.getByRole('button', { name: 'Start practice' }).click();
      await expect(
        page.getByRole('heading', { level: 1, name: 'Hand tiers practice' }),
      ).toBeVisible();
      await expect(page.getByText('1 / 5')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    },
  },
  {
    name: 'Hand tiers practice feedback, longest reason',
    drillCard: true,
    open: openPracticeReasonFixture,
  },
  {
    // TASK-3.3: the Learn list straight after lesson 1's 5th Continue, with the status line and the tick.
    name: 'Learn, lesson 1 completed',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Learn' }).click();
      await page.getByRole('button', { name: '1 Hand tiers' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Hand tiers' })).toBeVisible();
      const next = page.getByRole('button', { name: 'Next' });
      const position = page.getByText(/^\d+ \/ \d+$/);
      for (let clicks = 0; clicks < 5 && (await next.count()) > 0; clicks++) {
        const before = await position.textContent();
        await next.click();
        await expect(position).not.toHaveText(before ?? '');
      }
      await page.getByRole('button', { name: 'Start practice' }).click();
      for (let card = 1; card <= 5; card++) {
        await expect(page.getByText(`${card} / 5`)).toBeVisible();
        await page.getByRole('button', { name: 'Premium' }).press('Enter');
        await page.getByRole('button', { name: 'Continue' }).click();
      }
      await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
      await expect(page.getByText('Hand tiers completed')).toBeVisible();
      await expect(page.getByText('Completed', { exact: true })).toBeVisible();
    },
    check: async (page, name) => {
      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const item = page
        .getByRole('listitem')
        .filter({ has: page.getByRole('button', { name: '1 Hand tiers' }) });
      await expect(item.getByText('Completed', { exact: true }), name).toBeVisible();
    },
  },
  {
    name: 'Advanced drill card',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Advanced drill' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
      await expect(page.locator('ul[aria-label="Hole cards"] [data-card]')).toHaveCount(2);
      await expect(page.locator('ul[aria-label="Table"] li')).toHaveCount(9);
      const answers = page.getByRole('group', { name: 'Your action' }).getByRole('button');
      await expect(answers).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(answers.nth(i)).toBeVisible();
      }
    },
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    name: 'Advanced drill answered',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Advanced drill' }).click();
      const raise = page.getByRole('group', { name: 'Your action' }).getByRole('button', {
        name: 'Raise',
      });
      await raise.click();
      await expect(raise).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    },
  },
  {
    // TASK-5.7 AC#6: the longest raise line a dealt card can have.
    name: 'Advanced drill raise card, longest line',
    drillCard: true,
    open: (page) =>
      openAdvancedFixture(
        page,
        LAYOUT_FIXTURES['BTN raise, three limpers'],
        "UTG limps, UTG+1 limps, MP limps, CO raises. You're on the BTN.",
      ),
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    // TASK-2.12 AC#4: the BB limpers card (SB completes) answers Check or Raise.
    name: 'Advanced drill BB limpers card, Check and Raise',
    drillCard: true,
    open: async (page) => {
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement(AdvancedCardView, { card: ACTION_FIXTURES['BB limpers'] }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
      const answers = page.getByRole('group', { name: 'Your action' }).getByRole('button');
      await expect(answers).toHaveText(['Check', 'Raise']);
      for (let i = 0; i < 2; i++) {
        await expect(answers.nth(i)).toBeVisible();
      }
    },
  },
  {
    // TASK-5.7 AC#7: three seats with two markers each and the longest line of all.
    name: 'Advanced drill BB re-raise card, three limpers',
    drillCard: true,
    open: (page) =>
      openAdvancedFixture(
        page,
        LAYOUT_FIXTURES['BB re-raise, three limpers'],
        "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB.",
      ),
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    // TASK-6.2: the longest line answered, with the row feedback below the answers.
    name: 'Advanced drill feedback, longest line',
    drillCard: true,
    open: (page) => openFeedbackFixture(page, 'row', { grade: 'wrong', major: true }),
    check: checkFeedbackGrades,
  },
  {
    // TASK-6.3: the longest reason under the row feedback; the table diagram gives way once answered.
    name: 'Advanced drill feedback with reason, longest line',
    drillCard: true,
    open: openReasonFixture,
    check: async (page, name) => {
      await expect(page.locator('ul[aria-label="Table"]'), name).toHaveCount(0);
    },
  },
  {
    // TASK-6.5: "Your answer" and the longest "Chart" line (with "also OK") between the badge row and the reason.
    name: 'Advanced drill feedback with answer lines, longest line',
    drillCard: true,
    open: openAnswerLinesFixture,
    check: async (page, name) => {
      await expect(page.locator('ul[aria-label="Table"]'), name).toHaveCount(0);
      const chart = longestChartAnswerText();
      expect(chart, name).toContain('also OK');
      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const lines = page.locator('dl.feedback-lines');
      for (const text of ['Your answer', 'Fold', 'Chart', chart]) {
        await expect(lines.getByText(text, { exact: true }), `${name}: ${text}`).toBeVisible();
      }
    },
  },
  {
    // TASK-6.6: the longest Basic reason (a Speculative hand) under the stacked feedback.
    name: 'Basic drill feedback with reason, longest',
    drillCard: true,
    open: openBasicReasonFixture,
  },
  {
    name: 'Position and seat groups last page',
    open: (page) =>
      openLessonLastPage(page, '2 Position and seat groups', 'Position and seat groups'),
  },
  {
    name: 'Folded to you last page',
    open: (page) => openLessonLastPage(page, '3 Folded to you', 'Folded to you'),
  },
  {
    // TASK-3.6: lesson 2's live first practice card, an Advanced card without the "Advanced drill" heading.
    name: 'Position and seat groups practice card',
    drillCard: true,
    open: async (page) => {
      await openLessonLastPage(page, '2 Position and seat groups', 'Position and seat groups');
      await page.getByRole('button', { name: 'Start practice' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText([
        'Position and seat groups practice',
      ]);
      await expect(page.getByText('1 / 5')).toBeVisible();
      await expect(page.locator('ul[aria-label="Table"] li')).toHaveCount(9);
      const answers = page.getByRole('group', { name: 'Your action' }).getByRole('button');
      await expect(answers).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(answers.nth(i)).toBeVisible();
      }
      await expect(page.getByRole('heading', { name: 'Advanced drill' })).toHaveCount(0);
    },
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    // TASK-3.6: the answered lesson card with the longest unopened reason and Chart line.
    name: 'Lesson practice feedback, longest unopened reason',
    drillCard: true,
    open: openLessonAdvancedFeedbackFixture,
  },
  {
    name: 'Behind limpers last page',
    open: (page) => openLessonLastPage(page, '4 Behind limpers', 'Behind limpers'),
  },
  {
    name: 'Facing a raise last page',
    open: (page) => openLessonLastPage(page, '5 Facing a raise', 'Facing a raise'),
  },
  {
    // TASK-3.7: the tallest lesson card, an unanswered limpers card with three limpers.
    name: 'Behind limpers practice card, longest line',
    drillCard: true,
    open: async (page) => {
      await openLessonFeedbackFixture(
        page,
        'Behind limpers practice',
        LESSON_FIXTURES['BTN limpers, three limpers'],
        '1 / 5',
      );
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "UTG limps, UTG+1 limps, HJ limps. You're on the BTN.",
      );
    },
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    // TASK-3.7: the answered limpers card with the longest limpers reason.
    name: 'Behind limpers practice feedback, longest reason',
    drillCard: true,
    open: async (page) => {
      await openLessonFeedbackFixture(
        page,
        'Behind limpers practice',
        LESSON_FIXTURES['SB limpers KQo'],
        '5 / 5',
        'fold',
      );
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "UTG limps, UTG+1 limps, BTN limps. You're on the SB.",
      );
      await expect(page.locator('[data-part="reason"]')).toHaveText(longestReasonIn(['limpers']));
    },
  },
  {
    // TASK-3.7: the answered raise-and-calls card with the longest action line.
    name: 'Facing a raise practice feedback, longest line',
    drillCard: true,
    open: async (page) => {
      await openLessonFeedbackFixture(
        page,
        'Facing a raise practice',
        LESSON_FIXTURES['BTN raise-and-calls AQs'],
        '5 / 5',
        'fold',
      );
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "UTG raises, UTG+1 calls, HJ calls. You're on the BTN.",
      );
      await expect(page.locator('[data-part="reason"]')).toHaveText(
        'Facing a raise and callers in BTN (Late), re-raise with ace-queen suited.',
      );
    },
  },
  {
    name: 'Re-raises last page',
    open: (page) => openLessonLastPage(page, '6 Re-raises', 'Re-raises'),
  },
  {
    name: 'Playing the blinds last page',
    open: (page) => openLessonLastPage(page, '7 Playing the blinds', 'Playing the blinds'),
  },
  {
    // TASK-3.8: the tallest unanswered lesson 6 card, BB re-raise with the longest action line.
    name: 'Re-raises practice card, BB re-raise three limpers',
    drillCard: true,
    open: async (page) => {
      await openLessonFeedbackFixture(
        page,
        'Re-raises practice',
        LAYOUT_FIXTURES['BB re-raise, three limpers'],
        '1 / 5',
      );
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB.",
      );
    },
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    // TASK-3.8: the tallest answered lesson 6 card, with the same longest line.
    name: 'Re-raises practice feedback, longest line',
    drillCard: true,
    open: async (page) => {
      await openLessonFeedbackFixture(
        page,
        'Re-raises practice',
        LESSON_FIXTURES['BB re-raise JJ, three limpers'],
        '5 / 5',
        'fold',
      );
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB.",
      );
      await expect(page.locator('[data-part="reason"]')).toHaveText(
        'Facing a re-raise of your raise in BB (Blinds), cap with a pair of jacks.',
      );
      await expect(page.locator('dl.feedback-lines dt, dl.feedback-lines dd')).toHaveText([
        'Your answer',
        'Fold',
        'Chart',
        'Raise (Call also OK)',
      ]);
    },
  },
  {
    // TASK-3.8: an unanswered lesson 7 card; the h1 wraps to two lines at 320-375 px.
    name: 'Playing the blinds practice card',
    drillCard: true,
    open: async (page) => {
      await openLessonFeedbackFixture(
        page,
        'Playing the blinds practice',
        LESSON_FIXTURES['SB blind-defence-early AKo'],
        '1 / 5',
      );
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "UTG+1 raises. You're on the SB.",
      );
    },
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    // TASK-3.8: the answered lesson 7 card with the longest blind-defence reason.
    name: 'Playing the blinds practice feedback, longest reason',
    drillCard: true,
    open: async (page) => {
      await openLessonFeedbackFixture(
        page,
        'Playing the blinds practice',
        LESSON_FIXTURES['SB blind-defence KQs'],
        '5 / 5',
        'fold',
      );
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "BTN raises. You're on the SB.",
      );
      const reason =
        'Defending SB (Blinds) against a raise from HJ or later, re-raise with king-queen suited.';
      expect(longestReasonIn(['blind-defence-early', 'blind-defence'])).toBe(reason);
      await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
      await expect(page.locator('dl.feedback-lines dt, dl.feedback-lines dd')).toHaveText([
        'Your answer',
        'Fold',
        'Chart',
        'Raise',
      ]);
    },
  },
  {
    // TASK-7.3: the tallest unanswered Advanced deck card, with the progress line under the h1.
    name: 'Advanced drill BB re-raise card with deck progress, three limpers',
    drillCard: true,
    open: async (page) => {
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Advanced drill'),
            createElement(DeckProgress, { answered: 19, total: 20 }),
            createElement(AdvancedCardView, {
              card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
              heading: null,
            }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
      await expect(page.locator('.deck-progress')).toHaveText('19 / 20');
      await expect(page.locator('[data-part="action-line"]')).toHaveText(
        "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB.",
      );
      await expect(page.locator('ul[aria-label="Table"] li')).toHaveCount(9);
    },
    check: (page, name) => expectInView(page, 'ul[aria-label="Table"] li', name),
  },
  {
    // TASK-7.3: the answer-lines feedback with the longest line and reason, under the h1 and the progress line.
    name: 'Advanced drill feedback with answer lines and deck progress, longest line',
    drillCard: true,
    open: async (page) => {
      const reason = longestReason();
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Advanced drill'),
            createElement(DeckProgress, { answered: 20, total: 20 }),
            createElement(AdvancedCardView, {
              card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
              pick: 'fold',
              heading: null,
            }),
            createElement(Feedback, {
              grade: { grade: 'wrong', major: true },
              lines: [
                { label: 'Your answer', value: 'Fold' },
                { label: 'Chart', value: longestChartAnswerText() },
              ],
              layout: 'row',
              reason,
              // Server-rendered: the handler never runs.
              onContinue: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.locator('.deck-progress')).toHaveText('20 / 20');
      await expect(page.getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
      await expect(page.locator('dl.feedback-lines')).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('ul[aria-label="Table"]'), name).toHaveCount(0);
    },
  },
  {
    // TASK-7.3: the deck end, until TASK-7.4's summary replaces it.
    name: 'Deck complete',
    open: async (page) => {
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement(DeckComplete, { answered: 20, total: 20 }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.getByText('20 / 20', { exact: true }), name).toBeVisible();
      await expect(page.locator('ul[aria-label="Hole cards"]'), name).toHaveCount(0);
      await expect(page.getByRole('button'), name).toHaveCount(0);
    },
  },
  {
    // TASK-7.4: the summary with 20 Wrong cards in the longest spot text and chart text.
    name: 'Deck summary, 20 Wrong Advanced cards, longest rows',
    open: (page) => openDeckSummaryFixture(page, 'wrong'),
    check: async (page, name) => {
      await expect(page.locator('ul.wrong-cards li'), name).toHaveCount(20);
      await expectActionsInFirstScreen(page, name);
      await expectInView(page, 'ul.wrong-cards li', name);
    },
  },
  {
    // TASK-7.4: the summary of a deck with no Wrong cards.
    name: 'Deck summary, Basic, no Wrong cards',
    open: (page) => openDeckSummaryFixture(page, 'correct'),
    check: async (page, name) => {
      await expect(page.getByRole('heading', { name: 'Wrong cards' }), name).toHaveCount(0);
      await expect(
        page
          .locator('dl.deck-summary div')
          .filter({ has: page.getByText('Wrong', { exact: true }) })
          .locator('dd'),
        name,
      ).toHaveText('0');
    },
  },
  {
    // TASK-7.5: the TASK-7.4 longest-row summary plus 5 retry cards in the same spot, 25 / 25.
    name: 'Deck summary with 20 Wrong and 5 Retry Advanced cards, longest rows',
    open: async (page) => {
      const spot = dealableSpots([1, 2, 3, 4, 5, 6]).reduce((a, b) =>
        spotText(b).length > spotText(a).length ? b : a,
      );
      let longest: { hand: HandClass; answer: Answer; text: string } | undefined;
      for (const hand of HAND_CLASSES) {
        const answer = legalAnswers(spot).find(
          (a) => gradeAdvanced(spot, hand, a).grade === 'wrong',
        );
        const text = chartAnswerText(spot, readCell(spot.seat, spot.situation, hand));
        if (answer !== undefined && (longest === undefined || text.length > longest.text.length)) {
          longest = { hand, answer, text };
        }
      }
      if (longest === undefined) throw new Error('No Wrong answer in the longest spot');
      const { hand, answer } = longest;
      const records = Array.from({ length: 25 }, (_, i) =>
        buildAnswerRecord({
          mode: 'advanced',
          hand,
          cards: dealBasicCard(createRandom(i), hand).cards,
          spot,
          answer,
          answerMs: 1000 + i * 100,
          answeredAt: 0,
          deckId: 'deck-0-0',
          lessonId: null,
          retry: [4, 5, 6, 7, 12].includes(i),
        }),
      );
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement(DeckSummary, {
              answered: 25,
              total: 25,
              records,
              onAnother: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: 'Retry cards' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.getByText('25 / 25', { exact: true }), name).toBeVisible();
      await expect(page.locator('ul.wrong-cards:not(.retry-cards) li'), name).toHaveCount(20);
      const retries = page.locator('ul.retry-cards li');
      await expect(retries, name).toHaveCount(5);
      for (let i = 0; i < 5; i++) await expect(retries.nth(i), name).toContainText('Retry');
      await expectActionsInFirstScreen(page, name);
      await expectInView(page, 'ul.retry-cards li', name);
    },
  },
  {
    // TASK-7.6: Home with the Resume deck entry, after one stored answer.
    name: 'Home, Resume deck',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      // The shown hand's tier, so no retry card is added and 19 cards are left.
      const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
      await expect(holeCards).toHaveCount(2);
      const [a = '', b = ''] = await holeCards.evaluateAll((nodes) =>
        nodes.map((n) => n.getAttribute('data-card') ?? ''),
      );
      const suited = a.charAt(1) === b.charAt(1) ? 's' : 'o';
      const hand = a.charAt(0) + b.charAt(0) + (a.charAt(0) === b.charAt(0) ? '' : suited);
      await page
        .getByRole('button', { name: TIER_NAMES[tierOf(hand)], exact: true })
        .press('Enter');
      await expect(page.getByRole('status')).toBeVisible();
      await page.getByRole('link', { name: 'Back to Home' }).click();
      await expect(page.getByRole('link', { name: 'Resume deck' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(
        page.getByRole('link', { name: 'Resume deck' }),
        name,
      ).toHaveAccessibleDescription('Basic · 19 cards left');
      await expectInView(page, '.resume-deck a', name);
      await expectInView(page, 'strong[data-part="rank"]', name);
      await expectInView(page, 'nav[aria-label="Activities"] a', name);
    },
  },
  {
    // TASK-2.10: Home while a newer build waits, with Update available and Reload under the heading.
    name: 'Home, Update available',
    open: async (page) => {
      await page.setContent(
        screenFixtureHtml(
          createElement(
            UpdateNoticeContext.Provider,
            { value: { available: true, reload: () => undefined } },
            createElement(Home, { routes: ROUTES }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await expect(page.getByRole('status')).toHaveText('Update available');
      await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
    },
    check: async (page, name) => {
      await expectInView(page, '.update-notice button', name);
      await expectInView(page, 'nav[aria-label="Activities"] a', name);
      const original = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        for (const selector of ['.update-notice', '.update-notice button']) {
          const box = await page.locator(selector).boundingBox();
          expect(box, `${name}: ${selector}`).not.toBeNull();
          expect(
            (box?.y ?? Infinity) + (box?.height ?? 0),
            `${name}: ${selector}`,
          ).toBeLessThanOrEqual(667);
        }
      } finally {
        if (original !== null) await page.setViewportSize(original);
      }
    },
  },
  {
    // TASK-7.7: the TASK-7.3 tallest feedback with End deck on the Back to Home row.
    name: 'Advanced drill feedback with answer lines, deck progress and End deck, longest line',
    drillCard: true,
    open: async (page) => {
      const reason = longestReason();
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Advanced drill'),
            createElement(DeckProgress, { answered: 20, total: 20 }),
            // Server-rendered: the handlers never run.
            createElement(EndDeck, { onEnd: () => undefined }),
            createElement(AdvancedCardView, {
              card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
              pick: 'fold',
              heading: null,
            }),
            createElement(Feedback, {
              grade: { grade: 'wrong', major: true },
              lines: [
                { label: 'Your answer', value: 'Fold' },
                { label: 'Chart', value: longestChartAnswerText() },
              ],
              layout: 'row',
              reason,
              onContinue: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.locator('.deck-progress')).toHaveText('20 / 20');
      await expect(page.getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
    },
    check: async (page, name) => {
      const endDeck = page.getByRole('button', { name: 'End deck' });
      await expect(endDeck, name).toBeVisible();
      const end = await endDeck.boundingBox();
      const back = await page.getByRole('link', { name: 'Back to Home' }).boundingBox();
      if (end === null || back === null)
        throw new Error(`No End deck or Back to Home box on ${name}`);
      expect(end.y, name).toBe(back.y);
      const overlap =
        end.x < back.x + back.width &&
        back.x < end.x + end.width &&
        end.y < back.y + back.height &&
        back.y < end.y + end.height;
      expect(overlap, name).toBe(false);
      await expectInView(page, 'button.end-deck', name);
    },
  },
  {
    // TASK-7.7: the summary of a deck ended by End deck before any answer.
    name: 'Deck summary, ended early with 0 answers',
    open: async (page) => {
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement(DeckSummary, {
              answered: 0,
              total: 20,
              records: [],
              onAnother: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.getByText('0 / 20', { exact: true }), name).toBeVisible();
      await expect(
        page
          .locator('dl.deck-summary div')
          .filter({ has: page.getByText('Accuracy', { exact: true }) })
          .locator('dd'),
        name,
      ).toHaveText('— (0 Acceptable)');
      await expect(page.locator('ul.wrong-cards'), name).toHaveCount(0);
      await expectActionsInFirstScreen(page, name);
    },
  },
  {
    // TASK-7.8: the TASK-7.7 tallest feedback plus the longest level-unlocked notice.
    name: 'Advanced drill feedback with answer lines, deck progress, End deck and level 6 unlocked, longest line',
    drillCard: true,
    open: async (page) => {
      const reason = longestReason();
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Advanced drill'),
            createElement(DeckProgress, { answered: 20, total: 20 }),
            // Server-rendered: the handlers never run.
            createElement(EndDeck, { onEnd: () => undefined }),
            createElement(AdvancedCardView, {
              card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
              pick: 'fold',
              heading: null,
            }),
            createElement(Feedback, {
              grade: { grade: 'wrong', major: true },
              lines: [
                { label: 'Your answer', value: 'Fold' },
                { label: 'Chart', value: longestChartAnswerText() },
              ],
              layout: 'row',
              reason,
              notices: [levelUnlockedText(6)],
              onContinue: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
    },
    check: async (page, name) => {
      const notice = page.locator('[data-part="level-unlocked"]');
      await expect(notice, name).toHaveText('Level 6 unlocked: blind-defence-early, blind-defence');
      await expect(notice, name).toBeVisible();
      await expectInView(page, '.feedback-continue', name);
    },
  },
  {
    // TASK-7.8: the summary of a deck in which level 5 unlocked.
    name: 'Deck summary with level 5 unlocked',
    open: async (page) => {
      const records = Array.from({ length: 20 }, (_, i) =>
        buildAnswerRecord({
          mode: 'advanced',
          hand: 'AA',
          cards: dealBasicCard(createRandom(i), 'AA').cards,
          spot: { seat: 'UTG', situation: 'unopened' },
          answer: 'raise',
          answerMs: 1000 + i * 100,
          answeredAt: 0,
          deckId: 'deck-0-0',
          lessonId: null,
        }),
      );
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement(DeckSummary, {
              answered: 20,
              total: 20,
              records,
              unlocked: [5],
              onAnother: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(
        page.getByText('Level 5 unlocked: re-raise, re-raise-not-mine', { exact: true }),
        name,
      ).toBeVisible();
      await expectActionsInFirstScreen(page, name);
    },
  },
  {
    // TASK-7.9: the discard question when a drill is opened over an unfinished deck.
    name: 'Discard the unfinished deck? question',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      // The shown hand's tier, so no retry card is added and 19 cards are left.
      const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
      await expect(holeCards).toHaveCount(2);
      const [a = '', b = ''] = await holeCards.evaluateAll((nodes) =>
        nodes.map((n) => n.getAttribute('data-card') ?? ''),
      );
      const suited = a.charAt(1) === b.charAt(1) ? 's' : 'o';
      const hand = a.charAt(0) + b.charAt(0) + (a.charAt(0) === b.charAt(0) ? '' : suited);
      await page
        .getByRole('button', { name: TIER_NAMES[tierOf(hand)], exact: true })
        .press('Enter');
      await expect(page.getByRole('status')).toBeVisible();
      await page.getByRole('link', { name: 'Back to Home' }).click();
      await expect(page.getByRole('link', { name: 'Resume deck' })).toBeVisible();
      await page.getByRole('link', { name: 'Advanced drill' }).click();
      await expect(
        page.getByRole('heading', { level: 1, name: 'Discard the unfinished deck?' }),
      ).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('.discard-detail'), name).toHaveText('Basic · 19 cards left');
      await expect(page.getByRole('button', { name: 'No, keep it' }), name).toBeVisible();
      await expect(page.getByRole('button', { name: 'Yes, discard it' }), name).toBeVisible();
      await expectInView(page, '.discard-actions button', name);
    },
  },
  {
    // TASK-8.1: the Chart screen at CO limpers.
    name: 'Chart CO limpers',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Chart', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Chart' })).toBeVisible();
      await page.getByLabel('Seat').selectOption('CO');
      await page.getByLabel('Situation').selectOption('limpers');
      await expect(page.locator('table.chart-grid caption')).toHaveText('CO (Late) limpers');
    },
    check: async (page, name) => {
      const colours = await page.evaluate(() => {
        const root = getComputedStyle(document.documentElement);
        const probe = document.createElement('div');
        document.body.append(probe);
        const resolve = (token: string) => {
          probe.style.background = root.getPropertyValue(token).trim();
          return getComputedStyle(probe).backgroundColor;
        };
        const tokens = ['--action-raise', '--action-call', '--action-fold'].map(resolve);
        probe.remove();
        const cells = ['AA', '22', '72o'].map((hand) => {
          const td = document.querySelector(`.chart-grid td[data-hand="${hand}"]`);
          return td ? getComputedStyle(td).backgroundColor : null;
        });
        return { tokens, cells };
      });
      expect(colours.cells, name).toEqual(colours.tokens);
      expect(new Set(colours.tokens).size, name).toBe(3);

      const original = page.viewportSize();
      expect(original, name).not.toBeNull();
      try {
        await page.setViewportSize({ width: 320, height: original?.height ?? 667 });
        const clipped = await page.evaluate(() =>
          [...document.querySelectorAll('.chart-grid td')]
            .filter((td) => td.scrollWidth > td.clientWidth)
            .map((td) => td.getAttribute('data-hand')),
        );
        expect(clipped, `${name} at 320 px`).toEqual([]);
      } finally {
        if (original) await page.setViewportSize(original);
      }

      await expectInView(page, '.chart-picker select', name);
    },
  },
  {
    // TASK-9.1: Progress over the AC#5 history: 10 Correct LJ unopened, then 10 timed-out BB limpers answers.
    name: 'Progress with seeded history',
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      const records = Array.from({ length: 20 }, (_, i) =>
        buildAnswerRecord({
          mode: 'advanced',
          hand: 'AA',
          cards: dealBasicCard(createRandom(i), 'AA').cards,
          spot:
            i < 10 ? { seat: 'LJ', situation: 'unopened' } : { seat: 'BB', situation: 'limpers' },
          answer: i < 10 ? 'raise' : null,
          answerMs: 1000,
          answeredAt: i,
          deckId: 'deck-0-0',
          lessonId: null,
        }),
      );
      await seedAnswers(page, records);
      await page.reload();
      await page.getByRole('link', { name: 'Progress', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Progress' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('tr[data-category="middle"] td'), name).toHaveText([
        '100.0% (0 Acceptable)',
        '10 cards',
      ]);
      await expect(page.locator('tr[data-category="early"] td').first(), name).toHaveText(
        'Not enough cards yet',
      );
      await expect(page.locator('[data-part="recall"]'), name).toHaveText('0.0% (0 Acceptable)');
      await expect(page.locator('[data-part="recall-reviews"]'), name).toHaveText('9 reviews');
      await expect(page.locator('[data-part="recall-mark"]'), name).toHaveText('Below target');
      // TASK-9.8 AC#6: no stored best, so the best is the current rank Novice.
      await expect(page.locator('strong[data-part="best-rank"]'), name).toHaveText('Novice');
      await expectInView(page, 'strong[data-part="best-rank"]', name);
      // TASK-9.9 SPEC-09: no Basic cards, so Apprentice's rows read "—" and 0.
      await expect(page.locator('[data-part="next-rank"]'), name).toHaveText('Apprentice');
      await expect(page.locator('[data-part="condition-text"]'), name).toHaveText([
        'Basic accuracy over the last 100 cards: — (needs 85.0%)',
        'Basic cards answered: 0 (needs 100)',
      ]);
      await expectInView(page, '[data-part="next-rank"]', name);
    },
  },
  {
    // TASK-9.5: Progress with 30 finished decks, one Basic AA answer each (Correct for even i, Wrong for odd i).
    name: 'Progress with 30 finished decks',
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { seedDecks } = await import('./support/seed-answers');
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      const decks = Array.from({ length: 30 }, (_, i) => ({
        schemaVersion: 1 as const,
        id: `deck-${String(1000 + i)}-${String(i)}`,
        mode: 'basic' as const,
        size: 10,
        startedAt: 1000 + i,
        endedAt: 2000 + i,
        status: 'finished' as const,
      }));
      await seedDecks(page, decks);
      await seedAnswers(
        page,
        decks.map((deck, i) =>
          buildAnswerRecord({
            mode: 'basic',
            hand: 'AA',
            cards: dealBasicCard(createRandom(i), 'AA').cards,
            spot: null,
            answer: i % 2 === 0 ? tierOf('AA') : 'trash',
            answerMs: 1000,
            answeredAt: 2000 + i,
            deckId: deck.id,
            lessonId: null,
          }),
        ),
      );
      await page.reload();
      await page.getByRole('link', { name: 'Progress', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Progress' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('svg[data-part="deck-chart"] circle'), name).toHaveCount(30);
      await expect(page.locator('[data-part="cards-answered"]'), name).toHaveText('30');
      await expect(page.locator('[data-part="decks-finished"]'), name).toHaveText('30');
    },
  },
  {
    // TASK-9.8 AC#2, AC#5: a stored best Regular above the current rank Apprentice, after a relaunch (A-1).
    name: 'Home with best rank Regular above current rank Apprentice',
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { seedProgressSlot } = await import('./support/seed-answers');
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await seedAnswers(
        page,
        Array.from({ length: 100 }, (_, i) =>
          buildAnswerRecord({
            mode: 'basic',
            hand: 'AA',
            cards: dealBasicCard(createRandom(i), 'AA').cards,
            spot: null,
            answer: tierOf('AA'),
            answerMs: 1000,
            answeredAt: 1000 + i,
            deckId: 'deck-0-0',
            lessonId: null,
          }),
        ),
      );
      await seedProgressSlot(page, 'highestRank', 'regular');
      await page.reload();
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('strong[data-part="rank"]'), name).toHaveText('Apprentice');
      await expect(page.locator('strong[data-part="best-rank"]'), name).toHaveText('Regular');
      await expectInView(page, 'strong[data-part="rank"]', name);
      await expectInView(page, 'strong[data-part="best-rank"]', name);
      await page.getByRole('link', { name: 'Progress', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Progress' }), name).toBeVisible();
      await expect(page.locator('strong[data-part="rank"]'), name).toHaveText('Apprentice');
      await expect(page.locator('strong[data-part="best-rank"]'), name).toHaveText('Regular');
      await expectInView(page, 'strong[data-part="best-rank"]', name);
      // TASK-9.9 SPEC-09: the next rank follows the current rank Apprentice, not the best.
      await expect(page.locator('[data-part="next-rank"]'), name).toHaveText('Regular');
      await expect(page.locator('[data-part="condition-text"]'), name).toHaveText([
        'Apprentice met: yes',
        'Levels 1 to 3 unlocked: no (1 of 3)',
        'Advanced accuracy over the last 100 cards: — (needs 85.0%)',
      ]);
    },
  },
  {
    // TASK-6.4: the TASK-7.8 tallest feedback with the compact chart grid; the hole cards and line are hidden.
    name: 'Advanced drill feedback with chart grid, deck progress, End deck and level 6 unlocked, longest line',
    drillCard: true,
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { ChartGrid } = await import('../src/ui/ChartGrid');
      const card = LAYOUT_FIXTURES['BB re-raise, three limpers'];
      const reason = longestReason();
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Advanced drill'),
            createElement(DeckProgress, { answered: 20, total: 20 }),
            // Server-rendered: the handlers never run.
            createElement(EndDeck, { onEnd: () => undefined }),
            createElement(AdvancedCardView, { card, pick: 'fold', heading: null }),
            createElement(Feedback, {
              grade: { grade: 'wrong', major: true },
              lines: [
                { label: 'Your answer', value: 'Fold' },
                { label: 'Chart', value: longestChartAnswerText() },
              ],
              layout: 'row',
              reason,
              notices: [levelUnlockedText(6)],
              onContinue: (): void => undefined,
            }),
            createElement(ChartGrid, { spot: card.spot, highlight: card.hand, compact: true }),
          ),
        ),
      );
      await expect(page.getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await expect(page.locator('[data-part="reason"]')).toHaveText(reason);
      await expect(page.locator('table.chart-grid caption')).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('table.chart-grid caption'), name).toHaveText(
        'BB (Blinds) re-raise',
      );
      await expect(page.locator('.chart-grid tbody td'), name).toHaveCount(169);
      const highlighted = page.locator('.chart-grid td[data-highlight]');
      await expect(highlighted, name).toHaveCount(1);
      await expect(highlighted, name).toHaveAttribute('data-hand', 'AKo');

      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const outlines = await page.evaluate(() =>
        [...document.querySelectorAll('.chart-grid tbody td')].map((td) => {
          const style = getComputedStyle(td);
          return {
            highlighted: td.hasAttribute('data-highlight'),
            style: style.outlineStyle,
            width: style.outlineWidth,
          };
        }),
      );
      for (const outline of outlines) {
        if (outline.highlighted) {
          expect(outline, name).toEqual({ highlighted: true, style: 'solid', width: '3px' });
        } else {
          expect(outline.style, name).toBe('none');
        }
      }

      const original = page.viewportSize();
      expect(original, name).not.toBeNull();
      try {
        await page.setViewportSize({ width: 320, height: original?.height ?? 667 });
        const clipped = await page.evaluate(() =>
          [...document.querySelectorAll('.chart-grid td')]
            .filter((td) => td.scrollWidth > td.clientWidth)
            .map((td) => td.getAttribute('data-hand')),
        );
        expect(clipped, `${name} at 320 px`).toEqual([]);
      } finally {
        if (original) await page.setViewportSize(original);
      }

      // TASK-1.17: at least 8 px to spare at 375 x 667, so CI fonts (Linux container) fit too.
      const before = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await page.evaluate(
          () => document.getElementById('app-root')?.getBoundingClientRect().bottom ?? Infinity,
        );
        expect(bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
      } finally {
        if (before) await page.setViewportSize(before);
      }

      await expectInView(page, '.feedback-continue', name);
    },
  },
  {
    // TASK-8.2: the REQ-029 fit criterion: CO limpers, 22 selected by keyboard; the grid does not move (A-3).
    name: 'Chart CO limpers with 22 details',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Chart', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Chart' })).toBeVisible();
      await page.getByLabel('Seat').selectOption('CO');
      await page.getByLabel('Situation').selectOption('limpers');
      await expect(page.locator('table.chart-grid caption')).toHaveText('CO (Late) limpers');
      await expect(page.locator('.chart-details')).toHaveText('Tap a cell to see its details.');
      const grid = page.locator('table.chart-grid');
      // Page top, not viewport top: focusing 22 may scroll it into view.
      const top = () => grid.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
      const before = await top();
      await page.locator('table.chart-grid td[data-hand="22"]').press('Enter');
      await expect(page.locator('.chart-details dl')).toBeVisible();
      expect(
        Math.abs((await top()) - before),
        'grid top shift on first selection',
      ).toBeLessThanOrEqual(1);
    },
    check: async (page, name) => {
      await expect(page.locator('.chart-details dt, .chart-details dd'), name).toHaveText([
        'Hand',
        '22',
        'Action',
        'Call',
        'Also OK',
        'None',
        'Tier',
        'Speculative',
      ]);
      await expect(page.locator('.chart-grid td[aria-selected="true"]'), name).toHaveAttribute(
        'data-hand',
        '22',
      );
      await expectInView(page, '.chart-details', name);
    },
  },
  {
    // TASK-8.3: the longest justification text under the grid; no fit claim (A-3).
    name: 'Chart justification longest text',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Chart', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Chart' })).toBeVisible();
      await page.getByLabel('Seat').selectOption(LONGEST_JUSTIFICATION_SPOT.seat);
      await page.getByLabel('Situation').selectOption(LONGEST_JUSTIFICATION_SPOT.situation);
      await expect(page.locator('.chart-justification p')).toHaveText(
        spotJustification(FULL_RING_CHART, LONGEST_JUSTIFICATION_SPOT),
      );
    },
    check: async (page, name) => {
      await expect(page.locator('.chart-justification p'), name).toHaveText(
        spotJustification(FULL_RING_CHART, LONGEST_JUSTIFICATION_SPOT),
      );
      await expectInView(page, '.chart-justification', name);
    },
  },
  {
    // TASK-8.4: the Tiers view: 169 hands coloured by Basic tier, with the tier legend.
    name: 'Chart Tiers view',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Chart', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Chart' })).toBeVisible();
      await page.getByRole('button', { name: 'Tiers', exact: true }).press('Enter');
      await expect(page.locator('table.chart-grid caption')).toHaveText('Tiers');
    },
    check: async (page, name) => {
      const colours = await page.evaluate(() => {
        const root = getComputedStyle(document.documentElement);
        const probe = document.createElement('div');
        document.body.append(probe);
        const resolve = (token: string) => {
          probe.style.background = root.getPropertyValue(token).trim();
          return getComputedStyle(probe).backgroundColor;
        };
        const tokens = [
          '--tier-premium',
          '--tier-strong',
          '--tier-playable',
          '--tier-speculative',
          '--tier-trash',
        ].map(resolve);
        probe.remove();
        // One hand per tier in the golden table: premium, strong, playable, speculative, trash.
        const cells = ['AA', 'AQs', 'KQo', '22', '72o'].map((hand) => {
          const td = document.querySelector(`.chart-grid td[data-hand="${hand}"]`);
          return td ? getComputedStyle(td).backgroundColor : null;
        });
        return { tokens, cells };
      });
      expect(colours.cells, name).toEqual(colours.tokens);
      expect(new Set(colours.tokens).size, name).toBe(5);

      const original = page.viewportSize();
      expect(original, name).not.toBeNull();
      try {
        await page.setViewportSize({ width: 320, height: original?.height ?? 667 });
        const clipped = await page.evaluate(() =>
          [...document.querySelectorAll('.chart-grid td')]
            .filter((td) => td.scrollWidth > td.clientWidth)
            .map((td) => td.getAttribute('data-hand')),
        );
        expect(clipped, `${name} at 320 px`).toEqual([]);
      } finally {
        if (original) await page.setViewportSize(original);
      }

      await expectInView(page, '.tier-legend', name);
    },
  },
  {
    // TASK-6.7: the tallest Basic feedback with the compact tier grid; the hole cards are hidden (A-3).
    name: 'Basic drill feedback with tier grid, storage notice, deck progress and End deck, longest reason',
    drillCard: true,
    open: async (page) => {
      // The first longest Basic reason.
      const hand = HAND_CLASSES.reduce((a, b) =>
        basicReason(b).length > basicReason(a).length ? b : a,
      );
      const card = dealBasicCard(createRandom(1), hand);
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Basic drill'),
            createElement(DeckProgress, { answered: 20, total: 20 }),
            // Server-rendered: the handlers never run.
            createElement(EndDeck, { onEnd: () => undefined }),
            createElement(BasicCardView, {
              card,
              pick: tierOf(hand),
              onAnswer: () => undefined,
              onContinue: () => undefined,
            }),
          ),
        ),
      );
      await page.evaluate(() =>
        document
          .getElementById('root')
          ?.insertAdjacentHTML(
            'afterbegin',
            '<header class="storage-notice"><p role="status">Progress won\'t be saved on this device</p></header>',
          ),
      );
      await expect(page.locator('#app-root').getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await expect(page.locator('table.chart-grid caption')).toHaveText('Tiers');
    },
    check: async (page, name) => {
      // Imported here so this entry stays additive to the locked file.
      const { tierNumber } = await import('../src/core/tier/tier');
      const hand = HAND_CLASSES.reduce((a, b) =>
        basicReason(b).length > basicReason(a).length ? b : a,
      );
      await expect(page.locator('.chart-grid tbody td'), name).toHaveCount(169);
      const highlighted = page.locator('.chart-grid td[data-highlight]');
      await expect(highlighted, name).toHaveCount(1);
      await expect(highlighted, name).toHaveAttribute('data-hand', hand);
      await expect(page.locator('ul.hole-cards'), name).toBeHidden();

      const colours = await page.evaluate(() => {
        const root = getComputedStyle(document.documentElement);
        const probe = document.createElement('div');
        document.body.append(probe);
        const resolve = (token: string) => {
          probe.style.background = root.getPropertyValue(token).trim();
          return getComputedStyle(probe).backgroundColor;
        };
        const tokens = [
          '--tier-premium',
          '--tier-strong',
          '--tier-playable',
          '--tier-speculative',
          '--tier-trash',
        ].map(resolve);
        probe.remove();
        const cells = ['AA', 'AQs', 'KQo', '22', '72o'].map((h) => {
          const td = document.querySelector(`.chart-grid td[data-hand="${h}"]`);
          return td ? getComputedStyle(td).backgroundColor : null;
        });
        return { tokens, cells };
      });
      expect(colours.cells, name).toEqual(colours.tokens);
      expect(new Set(colours.tokens).size, name).toBe(5);

      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const outlines = await page.evaluate(() =>
        [...document.querySelectorAll('.chart-grid tbody td')].map((td) => {
          const style = getComputedStyle(td);
          return {
            highlighted: td.hasAttribute('data-highlight'),
            style: style.outlineStyle,
            width: style.outlineWidth,
            shadow: style.boxShadow,
          };
        }),
      );
      // TASK-6.13 Q-1, re-pinned in TASK-6.14: at every width the marked cell has bars above and below its text,
      // not the ring.
      for (const { shadow, ...outline } of outlines) {
        if (outline.highlighted) {
          expect({ style: outline.style, shadow }, name).toEqual({
            style: 'none',
            shadow: 'rgb(20, 23, 28) 0px 3px 0px 0px inset, rgb(20, 23, 28) 0px -3px 0px 0px inset',
          });
        } else {
          expect(outline.style, name).toBe('none');
          expect(shadow, name).toBe('none');
        }
      }
      const markers: readonly (readonly [string, string])[] = [
        ['.chart-hand', hand],
        ['.chart-tier', String(tierNumber(tierOf(hand)))],
      ];
      for (const [part, text] of markers) {
        const marker = highlighted.locator(part);
        await expect(marker, `${name} ${part}`).toHaveText(text);
        const box = await marker.boundingBox();
        expect(box?.width ?? 0, `${name} ${part} width`).toBeGreaterThan(1);
      }

      const original = page.viewportSize();
      expect(original, name).not.toBeNull();
      try {
        for (const width of [320, 375, 559, 560, 1440]) {
          await page.setViewportSize({ width, height: original?.height ?? 667 });
          const cells = await page.evaluate(() =>
            [...document.querySelectorAll('.chart-grid td')].map((td) => ({
              hand: td.getAttribute('data-hand'),
              clipped: td.scrollWidth > td.clientWidth,
              fontSize: getComputedStyle(td).fontSize,
            })),
          );
          const clipped = cells.filter((c) => c.clipped).map((c) => c.hand);
          expect(clipped, `${name} at ${String(width)} px`).toEqual([]);
          if (width === 375) expect(cells[0]?.fontSize, `${name} at 375 px`).toBe('8px');
          if (width === 560) expect(cells[0]?.fontSize, `${name} at 560 px`).toBe('12px');
        }
      } finally {
        if (original) await page.setViewportSize(original);
      }

      // TASK-1.17: at least 8 px to spare at 375 x 667, so CI fonts (Linux container) fit too.
      const before = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await page.evaluate(
          () => document.getElementById('app-root')?.getBoundingClientRect().bottom ?? Infinity,
        );
        expect(bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
      } finally {
        if (before) await page.setViewportSize(before);
      }

      await expectInView(page, '.feedback-continue', name);
    },
  },
  {
    // TASK-9.10: the tallest summary above the actions: a 2-line level notice and two rank changes.
    name: 'Deck summary with level 6 unlocked, two rank changes and 5 retry cards',
    open: async (page) => {
      const records = Array.from({ length: 25 }, (_, i) =>
        buildAnswerRecord({
          mode: 'advanced',
          hand: 'AA',
          cards: dealBasicCard(createRandom(i), 'AA').cards,
          spot: { seat: 'UTG', situation: 'unopened' },
          answer: i < 20 ? 'raise' : 'fold',
          answerMs: 1000 + i * 100,
          answeredAt: 0,
          deckId: 'deck-0-0',
          lessonId: null,
          retry: i >= 20,
        }),
      );
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement(DeckSummary, {
              answered: 25,
              total: 25,
              records,
              unlocked: [6],
              rankChanges: [
                { from: 'casino-ready', to: 'apprentice' },
                { from: 'apprentice', to: 'casino-ready' },
              ],
              onAnother: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
    },
    check: async (page, name) => {
      const changes = page.locator('[data-part="rank-change"]');
      await expect(changes, name).toHaveText([
        'Rank: Casino-ready → Apprentice',
        'Rank: Apprentice → Casino-ready',
      ]);
      for (let i = 0; i < 2; i++) await expect(changes.nth(i), name).toBeVisible();
      await expect(
        page.getByText('Level 6 unlocked: blind-defence-early, blind-defence', { exact: true }),
        name,
      ).toBeVisible();
      await expect(page.locator('ul.retry-cards li'), name).toHaveCount(5);
      await expectActionsInFirstScreen(page, name);
    },
  },
  {
    // TASK-9.9 A-4: the widest condition rows (Casino-ready at 93.5%, 7 of 8, 1 Major) and Top rank reached.
    name: 'Progress next-rank block with the Casino-ready conditions and Top rank reached',
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { NextRank } = await import('../src/ui/NextRank');
      const { RANK_RULES } = await import('../src/core/rank/rank');
      const rule = RANK_RULES.find((r) => r.rank === 'casino-ready');
      const [solid, accuracy, situations, noMajor] = rule?.conditions ?? [];
      if (
        rule === undefined ||
        solid?.kind !== 'rule' ||
        accuracy?.kind !== 'accuracy' ||
        situations?.kind !== 'situations' ||
        noMajor?.kind !== 'no-major'
      ) {
        throw new Error('unexpected Casino-ready rule');
      }
      const next = {
        rank: rule.rank,
        met: false,
        conditions: [
          { condition: solid, met: true, value: true },
          {
            condition: accuracy,
            met: false,
            value: { answered: 200, correct: 187, acceptable: 0, wrong: 13, ratio: 0.935 },
          },
          { condition: situations, met: false, value: situations.situations.slice(0, 7) },
          { condition: noMajor, met: false, value: 1 },
        ],
      };
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('h1', null, 'Progress'),
            createElement('h2', null, 'Rank'),
            createElement(NextRank, { next }),
            createElement(NextRank, { next: null }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Progress' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('[data-part="next-rank"]'), name).toHaveText('Casino-ready');
      const rows = page.locator('[data-part="condition-text"]');
      await expect(rows, name).toHaveText([
        'Solid met: yes',
        'Advanced accuracy over the last 200 cards: 93.5% (needs 95.0%)',
        'Situations in the last 200 cards: 7 of 8 (needs 8)',
        'Major errors in the last 100 cards: 1 (needs 0)',
      ]);
      for (let i = 0; i < 4; i++) await expect(rows.nth(i), name).toBeVisible();
      const top = page.locator('[data-part="next-rank-top"]');
      await expect(top, name).toHaveText('Top rank reached');
      await expect(top, name).toBeVisible();
    },
  },
  {
    // TASK-10.2 AC#1, AC#2: the Settings screen from Home on a fresh install.
    name: 'Settings',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Settings', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
    },
    check: async (page, name) => {
      const radios = page.locator('input[type="radio"][name="deck-size"]');
      await expect(radios, name).toHaveCount(4);
      expect(
        await radios.evaluateAll((all) => all.map((r) => (r as HTMLInputElement).value)),
      ).toEqual(['10', '20', '30', '50']);
      await expect(page.getByRole('radio', { name: '20 cards' }), name).toBeChecked();
    },
  },
  {
    // TASK-10.2 AC#4: deck size 10 picked, then the app launched again (reload) at #/settings.
    name: 'Settings, deck size 10 after relaunch',
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { readStoredSettings } = await import('./support/seed-answers');
      await page.goto('/');
      await page.getByRole('link', { name: 'Settings', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
      await page.getByRole('radio', { name: '10 cards' }).check();
      // The pick is saved without a Save step; wait for the write before closing.
      await expect.poll(() => readStoredSettings(page)).toEqual({ deckSize: 10, timer: 'off' });
      await page.reload();
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
    },
    check: async (page, name) => {
      const { readStoredSettings } = await import('./support/seed-answers');
      await expect(page.getByRole('radio', { name: '10 cards' }), name).toBeChecked();
      await expect(page.locator('input[type="radio"][name="deck-size"]:checked'), name).toHaveCount(
        1,
      );
      expect(await readStoredSettings(page), name).toEqual({ deckSize: 10, timer: 'off' });
    },
  },
  {
    // TASK-7.13 AC#1: deck size 10 picked in Settings, then a new Basic deck of 10 cards.
    name: 'Basic drill, deck size 10 from Settings',
    drillCard: true,
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { readStoredSettings } = await import('./support/seed-answers');
      await page.goto('/');
      await page.getByRole('link', { name: 'Settings', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
      await page.getByRole('radio', { name: '10 cards' }).check();
      await expect.poll(() => readStoredSettings(page)).toEqual({ deckSize: 10, timer: 'off' });
      await page.getByRole('link', { name: 'Back to Home' }).click();
      await page.getByRole('link', { name: 'Basic drill' }).click();
      await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('.deck-progress'), name).toHaveText('0 / 10');
    },
  },
  {
    // TASK-2.17 AC#1, AC#2: unselected radios have a 2 px ring at >= 3:1; the selected one has a dot.
    name: 'Settings, deck-size radio rings',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Settings', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
    },
    check: async (page, name) => {
      const radio = (size: number) => page.getByRole('radio', { name: `${size} cards` });
      const expectMarked = async (checked: number) => {
        for (const size of [10, 20, 30, 50]) {
          const label = `${name}, ${size} radio`;
          const box = await radio(size).boundingBox();
          expect(Math.abs((box?.width ?? 0) - 44), label).toBeLessThanOrEqual(0.5);
          expect(Math.abs((box?.height ?? 0) - 44), label).toBeLessThanOrEqual(0.5);
          const { ring, centre } = await radioPixels(page, radio(size));
          for (const c of ring)
            expect(c, `${label} ring ${ring.join(', ')}`).toBeGreaterThanOrEqual(3);
          if (size === checked) expect(centre, `${label} centre`).toBeGreaterThanOrEqual(3);
          else expect(centre, `${label} centre`).toBeLessThan(1.5);
        }
      };
      await expect(radio(20), name).toBeChecked();
      await expectMarked(20);
      await radio(50).click();
      await expect(radio(50), name).toBeChecked();
      await expectMarked(50);

      if (test.info().project.name.startsWith('chromium')) {
        const appearances = () =>
          page
            .locator('input[type="radio"][name="deck-size"]')
            .evaluateAll((all) => all.map((r) => getComputedStyle(r).appearance));
        await page.emulateMedia({ forcedColors: 'active' });
        expect(await appearances(), name).toEqual(['auto', 'auto', 'auto', 'auto']);
        await page.emulateMedia({ forcedColors: 'none' });
        expect(await appearances(), name).toEqual(['none', 'none', 'none', 'none']);
      }
    },
  },
  {
    // TASK-4.4 AC#2, AC#4: each answer shows its key 1-5, every control has a visible focus ring, and the
    // drill runs on the keyboard alone (Tab, Space, Enter and the digit keys).
    name: 'Basic drill, keyboard only',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).press('Enter');
      await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    },
    check: async (page, name) => {
      const tiers = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];
      const answer = (tier: string) => page.getByRole('button', { name: tier, exact: true });
      for (const [i, tier] of tiers.entries()) {
        const badge = await answer(tier).evaluate((el) => getComputedStyle(el, '::before').content);
        expect(badge, `${name}, ${tier} badge`).toBe(`"${i + 1}"`);
        await expect(answer(tier), name).toHaveAttribute('aria-keyshortcuts', String(i + 1));
      }

      const expectRing = async (target: ReturnType<Page['locator']>, label: string) => {
        const outline = await target.evaluate((el) => {
          const style = getComputedStyle(el);
          return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
        });
        expect(outline.style, `${name}, ${label} outline`).not.toBe('none');
        expect(outline.width, `${name}, ${label} outline width`).toBeGreaterThan(0);
      };
      const controls = [
        page.getByRole('link', { name: 'Back to Home' }),
        page.getByRole('button', { name: 'End deck' }),
        ...tiers.map(answer),
      ];
      for (const [i, control] of controls.entries()) {
        // A key press first, so the browser treats the focus as keyboard focus (:focus-visible).
        await page.keyboard.press('Shift');
        await control.focus();
        await expectRing(control, `control ${i}`);
      }

      if (test.info().project.name.startsWith('chromium')) {
        // Every visible link and button, by its index among all of them; Tab from the page start reaches each.
        const controlIndex = () =>
          page.evaluate(() =>
            [...document.querySelectorAll('a[href], button')].indexOf(
              document.activeElement as Element,
            ),
          );
        const visible = await page
          .locator('a[href], button')
          .evaluateAll((els) => els.flatMap((el, i) => (el.checkVisibility() ? [i] : [])));
        expect(visible.length, `${name}, visible controls`).toBeGreaterThanOrEqual(controls.length);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        const reached = new Set<number>();
        for (let i = 0; i < visible.length + 5; i++) {
          await page.keyboard.press('Tab');
          reached.add(await controlIndex());
        }
        expect(
          visible.filter((i) => !reached.has(i)),
          `${name}, controls Tab never reaches`,
        ).toEqual([]);
      }

      const yourPick = page
        .locator('section[aria-label="Feedback"] dl > div')
        .filter({ hasText: 'Your pick' })
        .locator('dd');
      await answer('Playable').focus();
      await page.keyboard.press('Space');
      await expect(yourPick, name).toHaveText('Playable');

      const continueButton = page.getByRole('button', { name: 'Continue' });
      const isFocused = () => continueButton.evaluate((el) => el === document.activeElement);
      for (let i = 0; i < 20 && !(await isFocused()); i++) await page.keyboard.press('Tab');
      expect(await isFocused(), `${name}, Tab reaches Continue`).toBe(true);
      await expectRing(continueButton, 'Continue');
      await page.keyboard.press('Enter');
      await expect(answer('Trash'), name).toBeVisible();
      await expect(yourPick, name).toHaveCount(0);

      await page.keyboard.press('5');
      await expect(yourPick, name).toHaveText('Trash');
    },
  },
  {
    // TASK-6.13 AC#1, AC#2: the tallest Basic feedback (the TASK-6.7 fixture); the hand's text clears the marker.
    name: 'Basic drill feedback tier grid, hand label clear of the marker',
    drillCard: true,
    open: async (page) => {
      const tallest = SWEEP_STATES.find(
        (s) =>
          s.name ===
          'Basic drill feedback with tier grid, storage notice, deck progress and End deck, longest reason',
      );
      if (!tallest) throw new Error('TASK-6.7 tier grid state not found');
      await tallest.open(page);
    },
    check: async (page, name) => {
      const hand = HAND_CLASSES.reduce((a, b) =>
        basicReason(b).length > basicReason(a).length ? b : a,
      );
      await expect(page.locator('.chart-grid tbody td'), name).toHaveCount(169);

      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const marked = await page.evaluate(() =>
        [...document.querySelectorAll('.chart-grid tbody td')].flatMap((td) => {
          const style = getComputedStyle(td);
          return style.boxShadow === 'none' && style.outlineStyle === 'none'
            ? []
            : [
                {
                  hand: td.getAttribute('data-hand'),
                  shadow: style.boxShadow,
                  style: style.outlineStyle,
                  width: style.outlineStyle === 'none' ? null : style.outlineWidth,
                },
              ];
        }),
      );
      // Re-pinned in TASK-6.14: the bars at every width.
      expect(marked, `${name}: cells with a marker`).toEqual([
        {
          hand,
          shadow: 'rgb(20, 23, 28) 0px 3px 0px 0px inset, rgb(20, 23, 28) 0px -3px 0px 0px inset',
          style: 'none',
          width: null,
        },
      ]);

      const original = page.viewportSize();
      try {
        for (const w of [320, 375]) {
          const result = await markerAt(page, w, ['.chart-hand', '.chart-tier']);
          expect(result.dealt, `${name}: dealt cell text on the marker at ${String(w)} px`).toEqual(
            [],
          );
          expect(result.hands, `${name}: hands on the marker at ${String(w)} px`).toEqual([]);
          if (w === 375) {
            expect(result.bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
          }
        }
      } finally {
        if (original) await page.setViewportSize(original);
      }
      await expect(page.locator('.chart-grid td[data-highlight]'), name).toHaveAttribute(
        'data-hand',
        hand,
      );
    },
  },
  {
    // TASK-6.14 AC#1, AC#3: the TASK-6.7 fixture; from 560 px the dealt hand's text clears the bars too.
    name: 'Basic drill feedback tier grid at 560 px and wider, hand label clear of the marker',
    drillCard: true,
    open: async (page) => {
      const tallest = SWEEP_STATES.find(
        (s) =>
          s.name ===
          'Basic drill feedback with tier grid, storage notice, deck progress and End deck, longest reason',
      );
      if (!tallest) throw new Error('TASK-6.7 tier grid state not found');
      await tallest.open(page);
    },
    check: async (page, name) => {
      const hand = HAND_CLASSES.reduce((a, b) =>
        basicReason(b).length > basicReason(a).length ? b : a,
      );
      await expect(page.locator('.chart-grid tbody td'), name).toHaveCount(169);
      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const style = await page.locator('.chart-grid td[data-highlight]').evaluate((td) => {
        const s = getComputedStyle(td);
        return { outlineStyle: s.outlineStyle, boxShadow: s.boxShadow };
      });
      expect(style, `${name}: marker`).toEqual({
        outlineStyle: 'none',
        boxShadow: 'rgb(20, 23, 28) 0px 3px 0px 0px inset, rgb(20, 23, 28) 0px -3px 0px 0px inset',
      });

      const original = page.viewportSize();
      try {
        for (const w of [375, 560, 1280]) {
          const result = await markerAt(page, w, ['.chart-hand', '.chart-tier']);
          const at = `${name} at ${String(w)} px`;
          expect(result.marked, `${at}: cells with a marker`).toEqual([hand]);
          expect(result.dealt, `${at}: dealt cell text on the marker`).toEqual([]);
          expect(result.hands, `${at}: hands on the marker`).toEqual([]);
          if (w === 375) {
            expect(result.bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
          }
        }
      } finally {
        if (original) await page.setViewportSize(original);
      }
    },
  },
  {
    // TASK-6.14 AC#2, AC#3: the TASK-6.4 Advanced feedback; the dealt cell's letter clears the ring.
    name: 'Advanced drill feedback chart grid, letter clear of the marker',
    drillCard: true,
    open: async (page) => {
      const tallest = SWEEP_STATES.find(
        (s) =>
          s.name ===
          'Advanced drill feedback with chart grid, deck progress, End deck and level 6 unlocked, longest line',
      );
      if (!tallest) throw new Error('TASK-6.4 chart grid state not found');
      await tallest.open(page);
    },
    check: async (page, name) => {
      await expect(page.locator('.chart-grid tbody td'), name).toHaveCount(169);
      await page.addStyleTag({ content: 'html { filter: grayscale(1) }' });
      const original = page.viewportSize();
      try {
        for (const w of [375, 560, 1280]) {
          const result = await markerAt(page, w, ['.chart-letter']);
          const at = `${name} at ${String(w)} px`;
          expect(result.marked, `${at}: cells with a marker`).toEqual(['AKo']);
          expect(result.dealt, `${at}: dealt cell letter on the marker`).toEqual([]);
          expect(result.hands, `${at}: letters on the marker`).toEqual([]);
          if (w === 375) {
            expect(result.bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
          }
        }
      } finally {
        if (original) await page.setViewportSize(original);
      }
    },
  },
  {
    // TASK-10.7 AC#1–AC#3: the Focus drill chooser with its defaults, all of it in view at 375 x 667.
    name: 'Focus drill chooser',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Focus drill', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Focus drill' })).toBeVisible();
    },
    check: async (page, name) => {
      const values = (radioName: string) =>
        page
          .locator(`input[type="radio"][name="${radioName}"]`)
          .evaluateAll((all) => all.map((r) => (r as HTMLInputElement).value));
      expect(await values('focus-group'), name).toEqual([
        'any',
        'early',
        'middle',
        'late',
        'blinds',
      ]);
      expect(await values('focus-level'), name).toEqual(['any', '1', '2', '3', '4', '5', '6']);
      await expect(page.getByRole('radio', { name: 'Any', exact: true }), name).toBeChecked();
      await expect(page.getByRole('radio', { name: 'Any unlocked level' }), name).toBeChecked();
      const original = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await page
          .locator('fieldset')
          .last()
          .evaluate((el) => el.getBoundingClientRect().bottom);
        expect(bottom, `${name}: chooser bottom at 375 x 667`).toBeLessThanOrEqual(659);
      } finally {
        if (original) await page.setViewportSize(original);
      }
    },
  },
  {
    // TASK-10.1 SPEC-08: the Focus drill chooser with its Start button, in view at 375 x 667.
    name: 'Focus drill chooser with Start',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Focus drill', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Focus drill' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
    },
    check: async (page, name) => {
      const start = page.getByRole('button', { name: 'Start' });
      await expect(start, name).toBeVisible();
      await expect(start, name).toBeEnabled();
      const original = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await start.evaluate((el) => el.getBoundingClientRect().bottom);
        expect(bottom, `${name}: Start bottom at 375 x 667`).toBeLessThanOrEqual(625);
      } finally {
        if (original) await page.setViewportSize(original);
      }
    },
  },
  {
    // TASK-10.6 SPEC-09: Blinds with levels 1 and 2 unlocked shows both notes: Levels 3 and 4 "No spots", 5 and 6 locked.
    name: 'Focus drill chooser, Blinds with levels 1 and 2 unlocked',
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await seedAnswers(
        page,
        Array.from({ length: 50 }, (_, i) =>
          buildAnswerRecord({
            mode: 'advanced',
            hand: 'AA',
            cards: dealBasicCard(createRandom(i), 'AA').cards,
            spot: { seat: 'MP', situation: 'unopened' },
            answer: 'raise',
            answerMs: 1000,
            answeredAt: 1000 + i,
            deckId: 'deck-0-0',
            lessonId: null,
          }),
        ),
      );
      await page.reload();
      await page.getByRole('link', { name: 'Focus drill', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Focus drill' })).toBeVisible();
      await page.getByRole('radio', { name: 'Blinds', exact: true }).check();
    },
    check: async (page, name) => {
      const disabled = await page
        .locator('input[type="radio"][name="focus-level"]:disabled')
        .evaluateAll((all) => all.map((r) => (r as HTMLInputElement).value));
      expect(disabled, name).toEqual(['3', '4', '5', '6']);
      const locked = 'Locked levels unlock in order at 90% accuracy.';
      const notes = { 3: 'No spots', 4: 'No spots', 5: locked, 6: locked };
      for (const [level, text] of Object.entries(notes)) {
        const radio = page.getByRole('radio', { name: `Level ${level}`, exact: true });
        const id = await radio.getAttribute('aria-describedby');
        expect(id, `${name}: Level ${level}`).not.toBeNull();
        const note = page.locator(`[id="${String(id)}"]`);
        await expect(note, `${name}: Level ${level}`).toBeVisible();
        await expect(note, `${name}: Level ${level}`).toHaveText(text);
      }
      await expect(page.getByRole('button', { name: 'Start' }), name).toBeEnabled();
    },
  },
  {
    // TASK-10.1 SPEC-01 (AC#1): with levels 1 and 2 unlocked, Late + Level 2 deals only CO or BTN limpers, and each
    // answer is stored with mode focus.
    name: 'Focus drill card, Late + Level 2',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await seedAnswers(
        page,
        Array.from({ length: 50 }, (_, i) =>
          buildAnswerRecord({
            mode: 'advanced',
            hand: 'AA',
            cards: dealBasicCard(createRandom(i), 'AA').cards,
            spot: { seat: 'MP', situation: 'unopened' },
            answer: 'raise',
            answerMs: 1000,
            answeredAt: 1000 + i,
            deckId: 'deck-0-0',
            lessonId: null,
          }),
        ),
      );
      await page.reload();
      await page.getByRole('link', { name: 'Focus drill', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Focus drill' })).toBeVisible();
      await page.getByRole('radio', { name: 'Late', exact: true }).check();
      await page.getByRole('radio', { name: 'Level 2', exact: true }).check();
      await page.getByRole('button', { name: 'Start' }).press('Enter');
      await expect(page.getByRole('group', { name: 'Your action' })).toBeVisible();
      await expect(page.locator('fieldset')).toHaveCount(0);
    },
    check: async (page, name) => {
      // Imported here so this entry stays additive to the locked file.
      const { readStoredAnswers } = await import('./support/seed-answers');
      const original = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await page
          .locator('#app-root')
          .evaluate((el) => el.getBoundingClientRect().bottom);
        expect(bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(625);
      } finally {
        if (original) await page.setViewportSize(original);
      }

      const actions = page.getByRole('group', { name: 'Your action' }).getByRole('button');
      for (let i = 0; i < 8; i++) {
        const at = `${name}: card ${String(i + 1)}`;
        expect(['CO (Late)', 'BTN (Late)'], at).toContain(
          await page.locator('[data-part="your-seat"]').textContent(),
        );
        await expect(page.locator('.action-line'), at).toContainText('limps');
        await actions.first().press('Enter');
        const next = page.getByRole('button', { name: 'Continue' });
        await expect(next, at).toBeVisible();
        await next.press('Enter');
        await expect(next, at).toBeHidden();
      }

      await expect.poll(async () => (await readStoredAnswers(page)).length, name).toBe(58);
      const focus = (await readStoredAnswers(page)).slice(-8);
      for (const record of focus) {
        expect(record.mode, name).toBe('focus');
        expect(record.spot?.situation, name).toBe('limpers');
        expect(['CO', 'BTN'], name).toContain(record.spot?.seat);
      }
    },
  },
  {
    // TASK-10.1 SPEC-08: the feedback of a Late + Level 2 Focus card, all of it in view at 375 x 667.
    name: 'Focus drill feedback, Late + Level 2',
    drillCard: true,
    open: async (page) => {
      const card = SWEEP_STATES.find((s) => s.name === 'Focus drill card, Late + Level 2');
      if (!card) throw new Error('TASK-10.1 Focus drill card state not found');
      await card.open(page);
      await page
        .getByRole('group', { name: 'Your action' })
        .getByRole('button')
        .first()
        .press('Enter');
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    },
    check: async (page, name) => {
      const original = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await page
          .locator('#app-root')
          .evaluate((el) => el.getBoundingClientRect().bottom);
        expect(bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(625);
      } finally {
        if (original) await page.setViewportSize(original);
      }
    },
  },
  {
    // TASK-7.12 SPEC-09 (AC#4): the Focus deck summary after one answer and End deck; Another deck keeps the filter.
    name: 'Focus deck summary, Late + Level 2',
    open: async (page) => {
      const card = SWEEP_STATES.find((s) => s.name === 'Focus drill card, Late + Level 2');
      if (!card) throw new Error('TASK-10.1 Focus drill card state not found');
      await card.open(page);
      await page
        .getByRole('group', { name: 'Your action' })
        .getByRole('button')
        .first()
        .press('Enter');
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await page.getByRole('button', { name: 'End deck' }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
    },
    check: async (page, name) => {
      // Imported here so this entry stays additive to the locked file.
      const { readStoredDecks } = await import('./support/seed-answers');
      const another = page.getByRole('button', { name: 'Another deck' });
      const original = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await another.evaluate((el) => el.getBoundingClientRect().bottom);
        expect(bottom, `${name}: Another deck bottom at 375 x 667`).toBeLessThanOrEqual(625);
      } finally {
        if (original) await page.setViewportSize(original);
      }

      await another.press('Enter');
      await expect(
        page.getByRole('heading', { level: 1, name: 'Focus drill' }),
        name,
      ).toBeVisible();
      await expect(page.locator('.deck-progress'), name).toHaveText('0 / 20');
      expect(['CO (Late)', 'BTN (Late)'], name).toContain(
        await page.locator('[data-part="your-seat"]').textContent(),
      );

      await expect.poll(async () => (await readStoredDecks(page)).length, name).toBe(2);
      // In key order: deck-<startedAt>-<seed>, the finished deck first.
      const decks = await readStoredDecks(page);
      expect(
        decks.map((d) => d.status),
        name,
      ).toEqual(['finished', 'in-progress']);
      for (const deck of decks) {
        expect(deck.mode, name).toBe('focus');
        expect(deck.filter, name).toEqual({ group: 'late', level: 2 });
      }
    },
  },
  {
    // TASK-5.12 AC#1, AC#4: each Advanced answer shows its key F, C, K or R, every control has a visible focus
    // ring, and the drill runs on the keyboard alone (Tab, Space, Enter and the letter keys).
    name: 'Advanced drill, keyboard only',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Advanced drill' }).press('Enter');
      await expect(page.getByRole('group', { name: 'Your action' })).toBeVisible();
    },
    check: async (page, name) => {
      const keys: Record<Answer, string> = { fold: 'F', call: 'C', check: 'K', raise: 'R' };
      const byName = new Map(
        (Object.keys(keys) as Answer[]).map((a) => [ANSWER_NAMES[a], keys[a]] as const),
      );
      const answers = page.getByRole('group', { name: 'Your action' }).getByRole('button');
      const names = await answers.allTextContents();
      expect(names.length, `${name}, answers`).toBeGreaterThanOrEqual(2);
      for (const [i, answerName] of names.entries()) {
        const letter = byName.get(answerName);
        expect(letter, `${name}, ${answerName} key`).toBeDefined();
        const badge = await answers
          .nth(i)
          .evaluate((el) => getComputedStyle(el, '::before').content);
        expect(badge, `${name}, ${answerName} badge`).toBe(`"${letter ?? ''}"`);
        await expect(answers.nth(i), name).toHaveAttribute('aria-keyshortcuts', letter ?? '');
      }

      // At 320px every answer, even pressed (bold, thick border), keeps its badge and name on one line.
      const viewport = page.viewportSize();
      if (viewport !== null) {
        await page.setViewportSize({ width: 320, height: viewport.height });
        const fits = await answers.evaluateAll((els) => {
          for (const el of els) el.setAttribute('aria-pressed', 'true');
          const sizes = els.map((el) => ({
            height: el.getBoundingClientRect().height,
            overflow: el.scrollWidth - el.clientWidth,
          }));
          for (const el of els) el.removeAttribute('aria-pressed');
          return sizes;
        });
        await page.setViewportSize(viewport);
        for (const [i, size] of fits.entries()) {
          expect(size.overflow, `${name}, ${names[i]} overflow at 320px`).toBeLessThanOrEqual(0);
          expect(size.height, `${name}, ${names[i]} height at 320px`).toBe(fits[0]?.height);
        }
      }

      const expectRing = async (target: ReturnType<Page['locator']>, label: string) => {
        const outline = await target.evaluate((el) => {
          const style = getComputedStyle(el);
          return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
        });
        expect(outline.style, `${name}, ${label} outline`).not.toBe('none');
        expect(outline.width, `${name}, ${label} outline width`).toBeGreaterThan(0);
      };
      const controls = [
        page.getByRole('link', { name: 'Back to Home' }),
        page.getByRole('button', { name: 'End deck' }),
        ...names.map((_, i) => answers.nth(i)),
      ];
      for (const [i, control] of controls.entries()) {
        // A key press first, so the browser treats the focus as keyboard focus (:focus-visible).
        await page.keyboard.press('Shift');
        await control.focus();
        await expectRing(control, `control ${i}`);
      }

      if (test.info().project.name.startsWith('chromium')) {
        // Every visible link and button, by its index among all of them; Tab from the page start reaches each.
        const controlIndex = () =>
          page.evaluate(() =>
            [...document.querySelectorAll('a[href], button')].indexOf(
              document.activeElement as Element,
            ),
          );
        const visible = await page
          .locator('a[href], button')
          .evaluateAll((els) => els.flatMap((el, i) => (el.checkVisibility() ? [i] : [])));
        expect(visible.length, `${name}, visible controls`).toBeGreaterThanOrEqual(controls.length);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        const reached = new Set<number>();
        for (let i = 0; i < visible.length + 5; i++) {
          await page.keyboard.press('Tab');
          reached.add(await controlIndex());
        }
        expect(
          visible.filter((i) => !reached.has(i)),
          `${name}, controls Tab never reaches`,
        ).toEqual([]);
      }

      const yourAnswer = page
        .locator('section[aria-label="Feedback"] dl > div')
        .filter({ hasText: 'Your answer' })
        .locator('dd');
      await answers.first().focus();
      await page.keyboard.press('Space');
      await expect(yourAnswer, name).toHaveText(names[0] ?? '');

      const continueButton = page.getByRole('button', { name: 'Continue' });
      const isFocused = () => continueButton.evaluate((el) => el === document.activeElement);
      for (let i = 0; i < 20 && !(await isFocused()); i++) await page.keyboard.press('Tab');
      expect(await isFocused(), `${name}, Tab reaches Continue`).toBe(true);
      await expectRing(continueButton, 'Continue');
      await page.keyboard.press('Enter');
      await expect(yourAnswer, name).toHaveCount(0);
      await expect(answers.first(), name).toBeVisible();

      const first = (await answers.first().textContent()) ?? '';
      await page.keyboard.press(byName.get(first)?.toLowerCase() ?? '');
      await expect(yourAnswer, name).toHaveText(first);
    },
  },
  {
    // TASK-7.17 (SPEC-05): a newer version opens the database at a higher version while a deck runs.
    name: 'Basic drill, updated in another window',
    drillCard: true,
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
      await page.evaluate(
        () =>
          new Promise<void>((resolve, reject) => {
            const request = indexedDB.open('limitflash', 3);
            request.onsuccess = () => {
              request.result.close();
              resolve();
            };
            request.onerror = () => reject(request.error);
          }),
      );
      await expect(
        page.getByRole('heading', { level: 1, name: 'LimitFlash was updated in another window' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
    },
  },
  {
    // TASK-10.3 AC#1, AC#3: deck size 30 and timer 3 s picked, then the app launched again (reload).
    name: 'Settings, deck size 30 and timer 3 s after relaunch',
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { readStoredSettings } = await import('./support/seed-answers');
      await page.goto('/');
      await page.getByRole('link', { name: 'Settings', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
      await page.getByRole('radio', { name: '30 cards', exact: true }).check();
      await page.getByRole('radio', { name: '3 s', exact: true }).check();
      // The picks are saved without a Save step; wait for the write before closing (A-3).
      await expect.poll(() => readStoredSettings(page)).toEqual({ deckSize: 30, timer: '3s' });
      await page.reload();
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
    },
    check: async (page, name) => {
      const { readStoredSettings } = await import('./support/seed-answers');
      await expect(page.getByRole('radio', { name: '30 cards', exact: true }), name).toBeChecked();
      await expect(page.getByRole('radio', { name: '3 s', exact: true }), name).toBeChecked();
      await expect(page.locator('input[type="radio"]:checked'), name).toHaveCount(2);
      expect(await readStoredSettings(page), name).toEqual({ deckSize: 30, timer: '3s' });
    },
  },
  {
    // TASK-10.4 D-2: the TASK-7.3 tallest unanswered card with the answer countdown on the progress line (0 px added).
    name: 'Advanced drill BB re-raise card with deck progress and 10 s countdown, three limpers',
    drillCard: true,
    open: async (page) => {
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Advanced drill'),
            createElement(DeckProgress, { answered: 19, total: 20, secondsLeft: 10 }),
            // Server-rendered: the handlers never run.
            createElement(EndDeck, { onEnd: () => undefined }),
            createElement(AdvancedCardView, {
              card: LAYOUT_FIXTURES['BB re-raise, three limpers'],
              heading: null,
            }),
          ),
        ),
      );
      await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
      await expect(page.getByRole('timer')).toHaveText('10 s left');
      await expect(page.locator('ul[aria-label="Table"] li')).toHaveCount(9);
    },
    check: async (page, name) => {
      await expect(page.locator('.deck-progress [role="timer"]'), name).toHaveText('10 s left');
      await expectInView(page, '.countdown', name);
      const before = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = () =>
          page.evaluate(
            () => document.getElementById('app-root')?.getBoundingClientRect().bottom ?? Infinity,
          );
        const withCountdown = await bottom();
        expect(withCountdown, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
        await page.evaluate(() => document.querySelector('.countdown')?.remove());
        expect(withCountdown, `${name}: the countdown adds no height`).toBe(await bottom());
      } finally {
        if (before) await page.setViewportSize(before);
      }
    },
  },
  {
    // TASK-10.4 AC#8: the TASK-6.7 tallest Basic feedback, timed out ("Time's up", Wrong).
    name: 'Basic drill timed out with tier grid, storage notice, deck progress and End deck, longest reason',
    drillCard: true,
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { TIME_OUT_ANSWER } = await import('../src/core/record/answer-record');
      const hand = HAND_CLASSES.reduce((a, b) =>
        basicReason(b).length > basicReason(a).length ? b : a,
      );
      const card = dealBasicCard(createRandom(1), hand);
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Basic drill'),
            createElement(DeckProgress, { answered: 20, total: 20 }),
            // Server-rendered: the handlers never run.
            createElement(EndDeck, { onEnd: () => undefined }),
            createElement(BasicCardView, {
              card,
              pick: TIME_OUT_ANSWER,
              onAnswer: () => undefined,
              onContinue: () => undefined,
            }),
          ),
        ),
      );
      await page.evaluate(() =>
        document
          .getElementById('root')
          ?.insertAdjacentHTML(
            'afterbegin',
            '<header class="storage-notice"><p role="status">Progress won\'t be saved on this device</p></header>',
          ),
      );
      await expect(page.locator('#app-root').getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    },
    check: async (page, name) => {
      const hand = HAND_CLASSES.reduce((a, b) =>
        basicReason(b).length > basicReason(a).length ? b : a,
      );
      await expect(page.locator('[data-part="reason"]'), name).toHaveText(basicReason(hand));
      await expect(page.locator('dl.feedback-lines dd').first(), name).toHaveText("Time's up");
      await expect(page.locator('.feedback [role="status"]'), name).toHaveText('Wrong');
      await expect(page.locator('table.chart-grid caption'), name).toHaveText('Tiers');
      const before = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await page.evaluate(
          () => document.getElementById('app-root')?.getBoundingClientRect().bottom ?? Infinity,
        );
        expect(bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
      } finally {
        if (before) await page.setViewportSize(before);
      }
      await expectInView(page, '.feedback-continue', name);
    },
  },
  {
    // TASK-10.4 AC#8: the TASK-6.4 Advanced feedback with chart grid, timed out ("Time's up", Wrong, not Major).
    name: 'Advanced drill timed out with chart grid, deck progress, End deck and level 6 unlocked, longest line',
    drillCard: true,
    open: async (page) => {
      // Imported here so this entry stays additive to the locked file.
      const { TIME_OUT_ANSWER, TIME_OUT_GRADE } = await import('../src/core/record/answer-record');
      const card = LAYOUT_FIXTURES['BB re-raise, three limpers'];
      await page.setContent(
        screenFixtureHtml(
          createElement(
            Fragment,
            null,
            createElement('a', { className: 'back-link', href: '#/' }, 'Back to Home'),
            createElement('h1', null, 'Advanced drill'),
            createElement(DeckProgress, { answered: 20, total: 20 }),
            // Server-rendered: the handlers never run.
            createElement(EndDeck, { onEnd: () => undefined }),
            createElement(AdvancedCardView, { card, pick: TIME_OUT_ANSWER, heading: null }),
            createElement(AdvancedFeedback, {
              card,
              pick: TIME_OUT_ANSWER,
              grade: TIME_OUT_GRADE,
              unlocked: [6],
              onContinue: (): void => undefined,
            }),
          ),
        ),
      );
      await expect(page.getByRole('status')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
      await expect(page.locator('table.chart-grid caption')).toBeVisible();
    },
    check: async (page, name) => {
      const { spot, hand } = LAYOUT_FIXTURES['BB re-raise, three limpers'];
      await expect(page.locator('dl.feedback-lines dt, dl.feedback-lines dd'), name).toHaveText([
        'Your answer',
        "Time's up",
        'Chart',
        chartAnswerText(spot, readCell(spot.seat, spot.situation, hand)),
      ]);
      await expect(page.getByRole('status'), name).toHaveText('Wrong');
      await expect(page.locator('[aria-pressed="true"]'), name).toHaveCount(0);
      await expect(page.locator('.feedback'), name).toContainText(levelUnlockedText(6));
      const before = page.viewportSize();
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        const bottom = await page.evaluate(
          () => document.getElementById('app-root')?.getBoundingClientRect().bottom ?? Infinity,
        );
        expect(bottom, `${name}: content bottom at 375 x 667`).toBeLessThanOrEqual(659);
      } finally {
        if (before) await page.setViewportSize(before);
      }
      await expectInView(page, '.feedback-continue', name);
    },
  },
  {
    // TASK-9.12 AC#1: the Reset progress confirmation opened from Settings on a fresh install.
    name: 'Settings, Reset progress confirmation',
    open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Settings', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
      await page.getByRole('button', { name: 'Reset progress' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Reset progress?' })).toBeVisible();
    },
    check: async (page, name) => {
      await expect(page.locator('#app-root button'), name).toHaveText(['Cancel', 'Reset']);
    },
  },
  {
    // TASK-9.12 SPEC-09: the clear's one readwrite transaction throws, so the confirmation shows the failure alert.
    name: 'Settings, reset failed',
    open: async (page) => {
      await page.addInitScript(() => {
        const original = IDBDatabase.prototype.transaction;
        const progressStores = 'answers,decks,schedules,lessonTicks,progress';
        IDBDatabase.prototype.transaction = function (
          this: IDBDatabase,
          ...args: Parameters<IDBDatabase['transaction']>
        ): IDBTransaction {
          const [stores, mode] = args;
          if (mode === 'readwrite' && [stores].flat().join(',') === progressStores) {
            throw new DOMException('Injected', 'UnknownError');
          }
          return original.apply(this, args);
        };
      });
      await page.goto('/');
      await page.getByRole('link', { name: 'Settings', exact: true }).press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
      await page.getByRole('button', { name: 'Reset progress' }).click();
      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      await expect(page.getByRole('alert')).toHaveText(
        "Progress couldn't be reset. Nothing was deleted.",
      );
    },
    check: async (page, name) => {
      await expect(
        page.getByRole('heading', { level: 1, name: 'Reset progress?' }),
        name,
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Reset', exact: true }), name).toBeEnabled();
    },
  },
];

for (const state of SWEEP_STATES) {
  test(`${state.name} passes the layout sweep`, async ({ page }) => {
    const origins = recordRequestOrigins(page);
    await state.open(page);
    expectOnlyOrigin(origins, new URL(page.url()).origin, state.name);
    await expectOnlyDrillMotion(page, state.name);
    try {
      await expectNoAxeViolations(page);
    } catch (error) {
      throw new Error(`axe on ${state.name}:\n${(error as Error).message}`, { cause: error });
    }
    await expectTouchTargets(page, state.name);
    await expectNoHorizontalScroll(page, state.name);
    if (state.drillCard) {
      await expectDrillCardFits(page, state.name);
    }
    await state.check?.(page, state.name);
  });
}

// Self-test probes: each check fails on a bad fixture and passes on a good one. They run only at 375x667.
const PROBE_PROJECTS = ['chromium-375x667', 'webkit-375x667'];

function skipOutsideProbeProjects(): void {
  test.skip(
    !PROBE_PROJECTS.includes(test.info().project.name),
    'probes run only in the 375x667 projects',
  );
}

test('scroll-width check fails on content wider than the viewport and passes when it fits', async ({
  page,
}) => {
  skipOutsideProbeProjects();

  await page.setContent('<div style="width:400px;height:10px"></div>');
  const error = await expectNoHorizontalScroll(page, 'probe').then(
    () => null,
    (e: unknown) => e as Error,
  );
  expect(error?.message).toContain('Horizontal scroll on probe at 320 px');
  expect(error?.message).toContain('at 375 px');
  expect(error?.message).toContain('at 390 px');
  expect(error?.message).not.toContain('at 768 px');

  await page.setContent('<div style="max-width:100%;height:10px"></div>');
  await expectNoHorizontalScroll(page, 'probe');
});

test('touch-target check fails on a 40 x 40 button, names it and skips hidden controls', async ({
  page,
}) => {
  skipOutsideProbeProjects();

  await page.setContent('<button style="width:40px;height:40px;padding:0">Go</button>');
  await expect(expectTouchTargets(page, 'probe')).rejects.toThrow(
    'Touch targets under 44 x 44 CSS px on probe',
  );
  await expect(expectTouchTargets(page, 'probe')).rejects.toThrow('button "Go" (40 x 40)');

  await page.setContent(
    '<button style="width:44px;height:44px;padding:0">Go</button><button hidden>Hidden</button>',
  );
  await expectTouchTargets(page, 'probe');
});

// TASK-6.9 AC#1, AC#2 (REQ-050.4): a dealt card's hole cards and the feedback fade in for at most 200 ms by default,
// and have no animation or transition at all under reduced motion.
test('motion: dealt cards and feedback fade within 200 ms, and not at all under reduced motion', async ({
  browser,
}) => {
  skipOutsideProbeProjects();
  const drills = [
    { link: 'Basic drill', answer: (page: Page) => page.getByRole('button', { name: 'Premium' }) },
    {
      link: 'Advanced drill',
      answer: (page: Page) =>
        page.getByRole('group', { name: 'Your action' }).getByRole('button').first(),
    },
  ];
  const motionOf = (page: Page, selector: string) =>
    page.locator(selector).evaluateAll((all) => {
      const ms = (time: string) => parseFloat(time) * (time.trim().endsWith('ms') ? 1 : 1000);
      const sum = (delays: string, durations: string) =>
        durations.split(',').map((d, i) => ms(delays.split(',')[i] ?? '0s') + ms(d));
      return {
        animations: document.getAnimations().length,
        elements: all.map((el) => {
          const s = getComputedStyle(el);
          return {
            name: s.animationName,
            animation: Math.max(...sum(s.animationDelay, s.animationDuration)),
            transition: Math.max(...sum(s.transitionDelay, s.transitionDuration)),
            times: [s.animationDelay, s.animationDuration, s.transitionDelay, s.transitionDuration],
          };
        }),
      };
    });

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    for (const drill of drills) {
      // A fresh context per drill: an unfinished deck would put the discard prompt in front of the next drill.
      const context = await browser.newContext({ reducedMotion });
      try {
        const page = await context.newPage();
        await page.goto('/');
        await page.getByRole('link', { name: drill.link }).click();
        for (const step of ['first card', 'after Continue']) {
          await expect(drill.answer(page)).toBeVisible();
          for (const moment of ['dealt', 'answered'] as const) {
            if (moment === 'answered') {
              await drill.answer(page).click();
              await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
            }
            const label = `${reducedMotion}: ${drill.link} ${step}, ${moment}`;
            const { animations, elements } = await motionOf(
              page,
              moment === 'dealt' ? '.hole-cards > li' : '.feedback',
            );
            expect(elements.length, label).toBeGreaterThan(0);
            for (const el of elements) {
              if (reducedMotion === 'reduce') {
                expect(el.name, label).toBe('none');
                expect(el.times, label).toEqual(['0s', '0s', '0s', '0s']);
              } else {
                expect(el.name, label).not.toBe('none');
                expect(el.animation, label).toBeGreaterThan(0);
                expect(el.animation, label).toBeLessThanOrEqual(200);
                expect(el.transition, label).toBe(0);
              }
            }
            if (reducedMotion === 'reduce') expect(animations, label).toBe(0);
          }
          await page.getByRole('button', { name: 'Continue' }).click();
        }
      } finally {
        await context.close();
      }
    }
  }
});

test('motion check fails on motion outside the drill card and feedback and on motion over 200 ms', async ({
  page,
}) => {
  skipOutsideProbeProjects();

  await page.setContent('<button style="transition: opacity 1s">Go</button>');
  await expect(expectOnlyDrillMotion(page, 'probe')).rejects.toThrow('Motion on probe:');
  await expect(expectOnlyDrillMotion(page, 'probe')).rejects.toThrow('button "Go"');

  await page.setContent('<section class="feedback" style="animation: x 300ms">Fb</section>');
  await expect(expectOnlyDrillMotion(page, 'probe')).rejects.toThrow('300');

  await page.setContent('<p>Ok</p>');
  expect(await expectOnlyDrillMotion(page, 'probe')).toBe(0);
});

test('drill-card check fails on a page taller than 375 x 667 and passes when it fits', async ({
  page,
}) => {
  skipOutsideProbeProjects();
  const projectViewport = page.viewportSize();

  // The doctype gives standards mode, as the app has; in quirks mode clientHeight is the page height.
  await page.setContent('<!doctype html><div style="height:900px"></div>');
  await expect(expectDrillCardFits(page, 'probe')).rejects.toThrow(
    'Drill card does not fit 375 x 667 on probe',
  );

  await page.setContent('<!doctype html><div style="height:300px"></div>');
  await expectDrillCardFits(page, 'probe');
  expect(page.viewportSize()).toEqual(projectViewport);
});

test('origin check fails on a request to another origin and names it', async ({ page }) => {
  skipOutsideProbeProjects();
  const origins = recordRequestOrigins(page);

  // Not port 9: WebKit blocks Fetch "bad ports" before any request event fires.
  await page.setContent('<img src="http://127.0.0.1:65535/probe.gif" alt="">', {
    waitUntil: 'load',
  });
  expect(() => expectOnlyOrigin(origins, 'http://localhost:4173', 'probe')).toThrow(
    'Requests to another origin on probe: http://127.0.0.1:65535',
  );

  expect(() =>
    expectOnlyOrigin(['http://localhost:4173'], 'http://localhost:4173', 'probe'),
  ).not.toThrow();
});

test('in-view check fails on a cut-off link, names it and passes when it fits', async ({
  page,
}) => {
  skipOutsideProbeProjects();
  const projectViewport = page.viewportSize();

  await page.setContent(
    '<!doctype html><body style="margin:0;overflow-x:hidden"><a href="#x" style="display:block;position:relative;left:300px;width:200px">Cut</a></body>',
  );
  const error = await expectInView(page, 'a', 'probe').then(
    () => null,
    (e: unknown) => e as Error,
  );
  expect(error?.message).toContain('Cut off on probe at 320 px');
  expect(error?.message).toContain('a "Cut"');

  await page.setContent(
    '<!doctype html><body style="margin:0"><a href="#x" style="display:block;max-width:100%">Fits</a></body>',
  );
  await expectInView(page, 'a', 'probe');

  await page.setContent('<!doctype html><body></body>');
  await expect(expectInView(page, 'a', 'probe')).rejects.toThrow('No visible a on probe at 320 px');
  expect(page.viewportSize()).toEqual(projectViewport);
});

test('touch-target check exempts chart-grid body cells and nothing else', async ({ page }) => {
  skipOutsideProbeProjects();
  const cell = '<td tabindex="0" style="width:20px;height:20px;padding:0">22</td>';

  await page.setContent(
    `<table class="chart-grid" style="border-spacing:0"><tbody><tr>${cell}</tr></tbody></table>`,
  );
  await expectTouchTargets(page, 'probe');

  await page.setContent(`<table style="border-spacing:0"><tbody><tr>${cell}</tr></tbody></table>`);
  await expect(expectTouchTargets(page, 'probe')).rejects.toThrow('td "22"');

  await page.setContent(
    `<table class="chart-grid" style="border-spacing:0"><thead><tr>${cell}</tr></thead></table>`,
  );
  await expect(expectTouchTargets(page, 'probe')).rejects.toThrow('td "22"');

  await page.setContent(
    '<table class="chart-grid"><tbody><tr><td><button style="width:20px;height:20px;padding:0">Go</button></td></tr></tbody></table>',
  );
  await expect(expectTouchTargets(page, 'probe')).rejects.toThrow('button "Go"');
});

test('touch targets: Home and every route-table screen measure at least 44 x 44 at 375 x 667', async ({
  page,
}) => {
  skipOutsideProbeProjects();
  expect(page.viewportSize()).toEqual({ width: 375, height: 667 });

  await page.goto('/');
  const appUrl = page.url();
  const visited: string[] = [];
  const screens = routeScreens(ROUTES);
  // A full load per screen, so the previous screen's h1 is never what the wait sees (TASK-2.12 A-3).
  const results = await expectTouchTargetsOnScreens(page, screens, async (p, screen) => {
    visited.push(screen.href);
    await p.goto('about:blank');
    await p.goto(new URL(screen.href, appUrl).href);
    await expect(p.locator('#app-root h1').first()).toBeVisible();
  });

  expect(visited).toEqual(screens.map((s) => s.href));
  expect(results.map((r) => r.href)).toEqual(visited);
  for (const result of results) {
    expect(result.targets, result.label).toBeGreaterThanOrEqual(1);
  }
});

/** A test route table entry whose screen is static HTML (TASK-2.12). */
function stubRoute(label: string, path: `/${string}`, order: number, html: string): RouteEntry {
  const Screen: ComponentType = () =>
    createElement('div', { dangerouslySetInnerHTML: { __html: html } });
  return { id: path.slice(1), label, path, order, Screen };
}

/** Opens a stub table's screens with setContent: the real Home for '#/', the entry's Screen otherwise. */
function stubVisit(
  table: readonly RouteEntry[],
  visited: string[],
): (page: Page, screen: SweepScreen) => Promise<void> {
  return async (page, screen) => {
    visited.push(screen.href);
    const entry = table.find((e) => hrefFor(e) === screen.href);
    await page.setContent(
      entry === undefined ? homeFixtureHtml(table) : screenFixtureHtml(createElement(entry.Screen)),
    );
  };
}

test('touch-target route check fails on a 40 x 40 stub control and names the screen and the element', async ({
  page,
}) => {
  skipOutsideProbeProjects();
  const table = [
    stubRoute(
      'Tiny stub',
      '/tiny',
      1,
      '<button style="width:40px;height:40px;padding:0">Tap</button>',
    ),
  ];
  const visited: string[] = [];

  const error = await expectTouchTargetsOnScreens(
    page,
    routeScreens(table),
    stubVisit(table, visited),
  ).then(
    () => null,
    (e: unknown) => e as Error,
  );

  expect(error?.message).toContain('Touch targets under 44 x 44 CSS px on Tiny stub (#/tiny):');
  expect(error?.message).toContain('- button "Tap" (40 x 40)');
  expect(error?.message).not.toContain('on Home');
  expect(visited).toEqual(['#/', '#/tiny']);
});

test('touch-target route check visits and measures every screen in a stub route table', async ({
  page,
}) => {
  skipOutsideProbeProjects();
  const table = [
    stubRoute(
      'Stub A',
      '/stub-a',
      2,
      '<button style="width:44px;height:44px;padding:0">A</button>',
    ),
    stubRoute(
      'Stub B',
      '/stub-b',
      1,
      '<a href="#/" style="display:block;width:48px;height:48px">B</a>',
    ),
  ];
  const visited: string[] = [];

  const results = await expectTouchTargetsOnScreens(
    page,
    routeScreens(table),
    stubVisit(table, visited),
  );

  expect(results.map((r) => r.href)).toEqual(['#/', '#/stub-a', '#/stub-b']);
  expect(results.map((r) => r.label)).toEqual(['Home', 'Stub A', 'Stub B']);
  expect(results[0]?.targets).toBeGreaterThanOrEqual(2);
  expect(results[1]?.targets).toBe(1);
  expect(results[2]?.targets).toBe(1);
  expect(visited).toEqual(['#/', '#/stub-a', '#/stub-b']);
});

test('the drill card, feedback, deck summary and resume states are registered in the sweep', () => {
  skipOutsideProbeProjects();
  const names = new Set(SWEEP_STATES.map((s) => s.name));
  const missing = [
    'Basic drill card',
    'Advanced drill card',
    'Advanced drill raise card, longest line',
    'Advanced drill BB limpers card, Check and Raise',
    'Basic drill graded',
    'Advanced drill answered',
    'Deck summary, 20 Wrong Advanced cards, longest rows',
    'Home, Resume deck',
    'Discard the unfinished deck? question',
  ].filter((name) => !names.has(name));
  expect(missing, `Missing from SWEEP_STATES: ${missing.join(', ')}`).toEqual([]);
});

/** Opens a real screen with a full load from about:blank, then waits for its h1 (TASK-2.13 A-3). */
function appVisit(
  appUrl: string,
  visited: string[],
): (page: Page, screen: SweepScreen) => Promise<void> {
  return async (page, screen) => {
    visited.push(screen.href);
    await page.goto('about:blank');
    await page.goto(new URL(screen.href, appUrl).href);
    await expect(page.locator('#app-root h1').first()).toBeVisible();
  };
}

test('axe: Home and every route-table screen report zero violations', async ({ page }) => {
  skipOutsideProbeProjects();
  const origins = recordRequestOrigins(page);

  await page.goto('/');
  const appUrl = page.url();
  const visited: string[] = [];
  const screens = routeScreens(ROUTES);
  const results = await expectNoAxeViolationsOnScreens(page, screens, appVisit(appUrl, visited));

  expect(visited).toEqual(screens.map((s) => s.href));
  expect(results.map((r) => r.href)).toEqual(visited);
  for (const result of results) {
    expect(result.passedRules.length, result.label).toBeGreaterThanOrEqual(1);
  }
  expectOnlyOrigin(origins, new URL(appUrl).origin, 'the route-table axe scan');
});

test('the storage error and update notice states are registered in the axe-scanned sweep', () => {
  skipOutsideProbeProjects();
  const names = new Set(SWEEP_STATES.map((s) => s.name));
  const missing = [
    "Progress couldn't be loaded",
    'Reset progress confirmation',
    "Home, progress won't be saved",
    "Basic drill graded, progress won't be saved",
    'Home, Update available',
  ].filter((name) => !names.has(name));
  expect(missing, `Missing from SWEEP_STATES: ${missing.join(', ')}`).toEqual([]);
});

test('axe route scan fails on a stub screen with a violation and names the screen and the rule', async ({
  page,
}) => {
  skipOutsideProbeProjects();
  const table = [
    stubRoute(
      'Bad stub',
      '/bad',
      1,
      '<h1>Bad stub</h1><button type="button" style="width:44px;height:44px;padding:0"></button>',
    ),
  ];
  const visited: string[] = [];

  const error = await expectNoAxeViolationsOnScreens(
    page,
    routeScreens(table),
    stubVisit(table, visited),
  ).then(
    () => null,
    (e: unknown) => e as Error,
  );

  expect(error?.message).toContain('axe on Bad stub (#/bad):');
  expect(error?.message).toContain('axe: 1 violation(s)');
  expect(error?.message).toContain('- button-name (');
  expect(error?.message).not.toContain('axe on Home');
  expect(visited).toEqual(['#/', '#/bad']);
});

test('axe route scan scans every screen in a stub route table', async ({ page }) => {
  skipOutsideProbeProjects();
  const table = [
    stubRoute(
      'Stub A',
      '/stub-a',
      2,
      '<h1>Stub A</h1><button type="button" style="width:44px;height:44px;padding:0">A</button>',
    ),
    stubRoute(
      'Stub B',
      '/stub-b',
      1,
      '<h1>Stub B</h1><a href="#/" style="display:block;width:48px;height:48px">B</a>',
    ),
  ];
  const visited: string[] = [];

  const results = await expectNoAxeViolationsOnScreens(
    page,
    routeScreens(table),
    stubVisit(table, visited),
  );

  expect(results.map((r) => r.href)).toEqual(['#/', '#/stub-a', '#/stub-b']);
  expect(results.map((r) => r.label)).toEqual(['Home', 'Stub A', 'Stub B']);
  expect(results[1]?.passedRules).toContain('button-name');
  expect(results[1]?.passedRules).not.toContain('link-name');
  expect(results[2]?.passedRules).toContain('link-name');
  expect(visited).toEqual(['#/', '#/stub-a', '#/stub-b']);
});

/**
 * TASK-2.17: WCAG 2.x contrast against the page colour #0e0f12 of one radio's pixels, from a screenshot decoded in
 * the page. `ring` samples CSS offsets 0.5 and 1.5 px in from the four mid-line edges; `centre` is the middle.
 * The clip is whole CSS px around the box, as layout can put the radio on a fractional y.
 */
async function radioPixels(
  page: Page,
  radio: ReturnType<Page['locator']>,
): Promise<{ ring: number[]; centre: number; scale: number }> {
  const box = await radio.boundingBox();
  if (!box) throw new Error('Radio has no bounding box');
  const clip = {
    x: Math.floor(box.x),
    y: Math.floor(box.y),
    width: Math.ceil(box.x + box.width) - Math.floor(box.x),
    height: Math.ceil(box.y + box.height) - Math.floor(box.y),
  };
  const png = (await page.screenshot({ clip })).toString('base64');
  const edges = {
    left: box.x - clip.x,
    top: box.y - clip.y,
    right: box.x + box.width - clip.x,
    bottom: box.y + box.height - clip.y,
    width: clip.width,
  };
  return page.evaluate(
    async ({ data, edges }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No 2d canvas context');
      context.drawImage(image, 0, 0);
      const linear = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      const luminance = (r: number, g: number, b: number) =>
        0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      const bg = luminance(0x0e, 0x0f, 0x12);
      const scale = image.width / edges.width;
      // CSS px from the clip origin to a device pixel index.
      const px = (css: number) => Math.floor(css * scale);
      const contrast = (x: number, y: number) => {
        const [r = 0, g = 0, b = 0] = context.getImageData(px(x), px(y), 1, 1).data;
        const l = luminance(r, g, b);
        const ratio = (Math.max(l, bg) + 0.05) / (Math.min(l, bg) + 0.05);
        return Math.round(ratio * 100) / 100;
      };
      const midX = (edges.left + edges.right) / 2;
      const midY = (edges.top + edges.bottom) / 2;
      const ring: number[] = [];
      for (const o of [0.5, 1.5]) {
        ring.push(
          contrast(edges.left + o, midY),
          contrast(edges.right - o, midY),
          contrast(midX, edges.top + o),
          contrast(midX, edges.bottom - o),
        );
      }
      return { ring, centre: contrast(midX, midY), scale };
    },
    { data: png, edges },
  );
}
