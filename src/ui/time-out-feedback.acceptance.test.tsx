// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { chartAnswerText } from '../core/answer/answer';
import { makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import { HAND_CLASSES } from '../core/chart/hand-class';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { dealBasicCard, type BasicCard } from '../core/deal/basic-deal';
import { createRandom } from '../core/random/random';
import { advancedReason, basicReason } from '../core/reason/reason';
import {
  buildAnswerRecord,
  TIME_OUT_ANSWER,
  TIME_OUT_GRADE,
  type AnswerRecord,
} from '../core/record/answer-record';
import { tierOf } from '../core/tier/tier';
import { AdvancedCardView, AdvancedFeedback } from './AdvancedDrill';
import { BasicCardView } from './BasicDrill';
import { TAP_GUARD_MS } from './Feedback';

// TASK-6.8 (REQ-008.2): a timed-out card's feedback shows "Time's up", Wrong (never Major) and the chart answer.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function mount(node: ReactNode): HTMLElement {
  cleanup();
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(node));
  return el;
}

const noop = (): void => undefined;

const UTG_UNOPENED: SpotId = { seat: 'UTG', situation: 'unopened' };
const UTG1_RAISE: SpotId = { seat: 'UTG+1', situation: 'raise' };

function dealt(spot: SpotId, hand: string, cards: DealtAdvancedCard['cards']): DealtAdvancedCard {
  return { spot, hand, cards, prior: priorActionFor(spot, createRandom(1)) };
}

const AA = dealt(UTG_UNOPENED, 'AA', [makeCard(12, 3), makeCard(12, 2)]);
const JJ = dealt(UTG1_RAISE, 'JJ', [makeCard(9, 3), makeCard(9, 2)]);

const STRONG_HAND = HAND_CLASSES.find((h) => tierOf(h) === 'strong') ?? '';
const STRONG: BasicCard = dealBasicCard(createRandom(1), STRONG_HAND);

/** The record of a card whose timer ran out, built through the grading entry point. */
function timedOutRecord(card: BasicCard, spot: SpotId | null): AnswerRecord {
  return buildAnswerRecord({
    mode: spot === null ? 'basic' : 'advanced',
    hand: card.hand,
    cards: card.cards,
    spot,
    answer: null,
    answerMs: 3000,
    answeredAt: 1_700_000_000_000,
    deckId: 'time-out-test',
    lessonId: null,
  });
}

function advancedTimedOut(card: DealtAdvancedCard, onContinue: () => void = noop): HTMLElement {
  const record = timedOutRecord(card, card.spot);
  // The caller hands the views the record's grade, which is TIME_OUT_GRADE.
  expect({ grade: record.grade, major: record.major }).toEqual(TIME_OUT_GRADE);
  return mount(
    <>
      <AdvancedCardView card={card} pick={TIME_OUT_ANSWER} heading={null} />
      <AdvancedFeedback
        card={card}
        pick={TIME_OUT_ANSWER}
        grade={TIME_OUT_GRADE}
        onContinue={onContinue}
      />
    </>,
  );
}

function basicTimedOut(onContinue: () => void = noop): HTMLElement {
  return mount(
    <BasicCardView card={STRONG} pick={TIME_OUT_ANSWER} onAnswer={noop} onContinue={onContinue} />,
  );
}

const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const reason = (el: HTMLElement) => el.querySelector('[data-part="reason"]')?.textContent;
const lines = (el: HTMLElement) =>
  [...(section(el)?.querySelectorAll('dl.feedback-lines > div') ?? [])].map((d) => [
    d.querySelector('dt')?.textContent,
    d.querySelector('dd')?.textContent,
  ]);
const answerButtons = (el: HTMLElement) => [
  ...el.querySelectorAll<HTMLButtonElement>('[role="group"][aria-label="Your action"] button'),
];

function tap(target: Element | null | undefined): void {
  expect(target).toBeTruthy();
  act(() => {
    (target as Element).dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }),
    );
  });
}

function enter(): void {
  act(() => {
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
  });
}

it("Advanced AA in UTG unopened that times out shows Time's up, Wrong and Raise", () => {
  const record = timedOutRecord(AA, UTG_UNOPENED);
  expect(record).toMatchObject({
    answer: 'Time-out',
    grade: 'wrong',
    major: false,
    timedOut: true,
  });

  const el = advancedTimedOut(AA);
  expect(status(el)).toBe('Wrong');
  expect(section(el)?.textContent).not.toContain('Major');
  expect(lines(el)).toEqual([
    ['Your answer', "Time's up"],
    ['Chart', 'Raise'],
  ]);
  expect(reason(el)).toBe(advancedReason(UTG_UNOPENED, 'AA', readCell('UTG', 'unopened', 'AA')));
  expect(el.querySelector('table')).toBeTruthy();

  const buttons = answerButtons(el);
  expect(buttons.map((b) => b.textContent)).toEqual(['Fold', 'Call', 'Raise']);
  for (const b of buttons) {
    expect(b.getAttribute('aria-pressed')).toBe('false');
    expect(b.getAttribute('aria-disabled')).toBe('true');
  }
});

it("Basic Strong card that times out shows Time's up, Wrong and Strong", () => {
  expect(tierOf(STRONG.hand)).toBe('strong');
  const record = timedOutRecord(STRONG, null);
  expect(record).toMatchObject({
    answer: 'Time-out',
    grade: 'wrong',
    major: false,
    timedOut: true,
  });
  expect({ grade: record.grade, major: record.major }).toEqual(TIME_OUT_GRADE);

  const el = basicTimedOut();
  expect(status(el)).toBe('Wrong');
  expect(section(el)?.textContent).not.toContain('Major');
  expect(lines(el)).toEqual([
    ['Your pick', "Time's up"],
    ["Hand's tier", 'Strong'],
  ]);
  expect(reason(el)).toBe(basicReason(STRONG.hand));
  expect(el.querySelector('table')).toBeTruthy();
});

it('time-out feedback keeps the Continue rules', () => {
  vi.useFakeTimers();
  for (const render of [basicTimedOut, (c: () => void) => advancedTimedOut(AA, c)]) {
    const onEnter = vi.fn();
    render(onEnter);
    enter();
    expect(onEnter).toHaveBeenCalledTimes(1);

    const onTap = vi.fn();
    const el = render(onTap);
    act(() => {
      vi.advanceTimersByTime(TAP_GUARD_MS - 1);
    });
    tap(section(el));
    expect(onTap).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    tap(section(el));
    expect(onTap).toHaveBeenCalledTimes(1);
  }
});

it('time-out shows the also-OK alternative', () => {
  const cell = readCell('UTG+1', 'raise', 'JJ');
  expect(cell.alternative).toBe('call');
  const el = advancedTimedOut(JJ);
  expect(lines(el)).toEqual([
    ['Your answer', "Time's up"],
    ['Chart', chartAnswerText(UTG1_RAISE, cell)],
  ]);
  expect(lines(el)[1]?.[1]).toContain('Call also OK');
  expect(status(el)).toBe('Wrong');
});

it('time-out feedback has the graded structure', () => {
  const structure = (el: HTMLElement) => ({
    dt: el.querySelectorAll('dt').length,
    buttons: [...el.querySelectorAll('button')].map((b) => b.textContent),
    tables: el.querySelectorAll('table').length,
    reasons: el.querySelectorAll('[data-part="reason"]').length,
  });

  const basicTimed = structure(basicTimedOut());
  const basicGraded = structure(
    mount(<BasicCardView card={STRONG} pick="strong" onAnswer={noop} onContinue={noop} />),
  );
  expect(basicTimed).toEqual(basicGraded);

  const advancedTimed = structure(advancedTimedOut(AA));
  const advancedGraded = structure(
    mount(
      <>
        <AdvancedCardView card={AA} pick="raise" heading={null} />
        <AdvancedFeedback
          card={AA}
          pick="raise"
          grade={{ grade: 'correct', major: false }}
          onContinue={noop}
        />
      </>,
    ),
  );
  expect(advancedTimed).toEqual(advancedGraded);
});
