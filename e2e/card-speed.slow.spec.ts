import { expect, test, type Page } from '@playwright/test';
import { tierNumber, tierOf } from '../src/core/tier/tier';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';
import { APP_URL } from './support/offline';

// TASK-7.14 (REQ-044): a 50-card Basic deck played from the keyboard; each answer-to-feedback and each
// Continue-to-card span runs from the input event to the first painted frame showing the change (D-2, D-4).

const BOUND_MS = process.env.CI ? 500 : 100;
const DECK_SIZE = 50;

type ProbeMode = 'feedback' | 'card';

/** Nearest-rank percentile (A-3). */
function p95(samples: readonly number[]): number {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil(0.95 * sorted.length) - 1] ?? NaN;
}

/** Class of two shown card codes, higher rank first: 'TT', 'K6s', 'K7o'. */
function classOf([a = '', b = '']: readonly string[]): string {
  if (a.charAt(0) === b.charAt(0)) return a.charAt(0) + b.charAt(0);
  return a.charAt(0) + b.charAt(0) + (a.charAt(1) === b.charAt(1) ? 's' : 'o');
}

/**
 * Arms a page-side probe: the next keydown marks `lf-input` at its timeStamp; once the target state is in the DOM
 * (feedback shown, or feedback gone and new hole cards shown), the task after the next animation frame marks
 * `lf-painted`. The span in ms is left on `window.lfSpan` for `readSpan`.
 */
async function armProbe(page: Page, mode: ProbeMode): Promise<void> {
  await page.evaluate((probeMode) => {
    const holeCodes = (): string =>
      [...document.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')]
        .map((el) => el.getAttribute('data-card'))
        .join(' ');
    const before = holeCodes();
    const reached = (): boolean => {
      const feedback = document.querySelector('section.feedback') !== null;
      if (probeMode === 'feedback') return feedback;
      const codes = holeCodes();
      return !feedback && codes.split(' ').length === 2 && codes !== before;
    };
    performance.clearMarks();
    performance.clearMeasures();
    const span = new Promise<number>((resolve) => {
      let input = false;
      const observer = new MutationObserver(() => {
        if (!input || !reached()) return;
        observer.disconnect();
        requestAnimationFrame(() => {
          // A message posted from the rAF callback is delivered after that frame is painted.
          const channel = new MessageChannel();
          channel.port1.onmessage = () => {
            performance.mark('lf-painted');
            performance.measure('lf-span', 'lf-input', 'lf-painted');
            resolve(performance.getEntriesByName('lf-span', 'measure')[0]?.duration ?? NaN);
          };
          channel.port2.postMessage(null);
        });
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-card'],
      });
      window.addEventListener(
        'keydown',
        (event) => {
          performance.mark('lf-input', { startTime: event.timeStamp });
          input = true;
        },
        { capture: true, once: true },
      );
    });
    (window as Window & { lfSpan?: Promise<number> }).lfSpan = span;
  }, mode);
}

function readSpan(page: Page): Promise<number> {
  return page.evaluate(
    () => (window as Window & { lfSpan?: Promise<number> }).lfSpan ?? Promise.resolve(NaN),
  );
}

test('a 50-card deck shows each next card and each feedback within the p95 bound', async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  const origins = recordRequestOrigins(page);

  // The deck-size write is async and a reload can abort it: pick 50 again until it reads back after a reload.
  await page.goto(`${APP_URL}#/settings`);
  const fifty = page.getByRole('radio', { name: '50 cards' });
  await fifty.check();
  await expect(async () => {
    await page.reload();
    if (await fifty.isChecked()) return;
    await fifty.check();
    throw new Error('Deck size 50 is not stored yet');
  }).toPass({ intervals: [100, 250, 500] });

  await page.goto(`${APP_URL}#/basic`);
  const progress = page.locator('.deck-progress');
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  await expect(progress).toHaveText(`0 / ${String(DECK_SIZE)}`);
  await expect(holeCards).toHaveCount(2);

  const feedbackSpans: number[] = [];
  const cardSpans: number[] = [];
  for (let i = 0; i < DECK_SIZE; i++) {
    const hand = classOf(
      await holeCards.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-card') ?? '')),
    );
    await armProbe(page, 'feedback');
    await page.keyboard.press(String(tierNumber(tierOf(hand))));
    feedbackSpans.push(await readSpan(page));
    await expect(page.getByRole('status')).toContainText('Correct');
    if (i === DECK_SIZE - 1) {
      await page.keyboard.press('Enter');
    } else {
      await armProbe(page, 'card');
      await page.keyboard.press('Enter');
      cardSpans.push(await readSpan(page));
    }
  }
  await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
  await expect(progress).toHaveText(`${String(DECK_SIZE)} / ${String(DECK_SIZE)}`);

  const cardP95 = p95(cardSpans);
  const feedbackP95 = p95(feedbackSpans);
  const project = testInfo.project.name;
  console.log(
    `card speed ${project}: Continue-to-card p95 ${cardP95.toFixed(1)} ms (n=${String(cardSpans.length)}), ` +
      `answer-to-feedback p95 ${feedbackP95.toFixed(1)} ms (n=${String(feedbackSpans.length)}), ` +
      `bound ${String(BOUND_MS)} ms`,
  );
  expect(cardSpans).toHaveLength(DECK_SIZE - 1);
  expect(feedbackSpans).toHaveLength(DECK_SIZE);
  expect([...cardSpans, ...feedbackSpans].every(Number.isFinite)).toBe(true);
  // Soft, so a slow run names both metrics.
  expect
    .soft(cardP95, `Continue-to-card p95 on ${project}: ${cardP95.toFixed(1)} ms`)
    .toBeLessThanOrEqual(BOUND_MS);
  expect
    .soft(feedbackP95, `answer-to-feedback p95 on ${project}: ${feedbackP95.toFixed(1)} ms`)
    .toBeLessThanOrEqual(BOUND_MS);
  expectOnlyOrigin(origins, new URL(APP_URL).origin, 'card speed run');
});
