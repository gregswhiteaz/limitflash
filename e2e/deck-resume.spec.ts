import { expect, test, type Page } from '@playwright/test';
import { ANSWER_NAMES, chartAnswer, type Answer } from '../src/core/answer/answer';
import { formatCard } from '../src/core/cards/cards';
import { readCell } from '../src/core/chart/full-ring';
import { buildAdvancedDeck, type AdvancedDeckCard } from '../src/core/deck/deck';
import { deckId } from '../src/core/deck/deck-record';
import { clockSeed } from '../src/core/random/random';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// TASK-7.6 (REQ-010.3, REQ-028.1, REQ-028.2): an Advanced deck closed after 5 answers is resumed from Home at
// card 6, and its summary covers all 20 answers.

const FIXED_TIME_MS = Date.UTC(2026, 0, 1);
const DECK_ID = deckId(FIXED_TIME_MS, clockSeed(FIXED_TIME_MS));

/** Every value of `storeName` in the app's database, read raw in the page. */
function readStore(page: Page, storeName: string): Promise<unknown[]> {
  return page.evaluate(
    (name) =>
      new Promise<unknown[]>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const request = db.transaction(name, 'readonly').objectStore(name).getAll();
          request.onsuccess = () => {
            db.close();
            resolve(request.result);
          };
          request.onerror = () => {
            db.close();
            reject(request.error);
          };
        };
      }),
    storeName,
  );
}

const chartAnswerOf = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;

/** Answers `cards` in order with their chart answers, checking each shown card's codes. */
async function play(page: Page, cards: readonly AdvancedDeckCard[], from: number): Promise<void> {
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  const answers = page.getByRole('group', { name: 'Your action' });
  for (const [i, card] of cards.entries()) {
    await expect(answers.getByRole('button').first()).toBeVisible();
    expect(
      await holeCards.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-card'))),
      `card ${String(from + i + 1)}`,
    ).toEqual(card.cards.map(formatCard));
    await answers
      .getByRole('button', { name: ANSWER_NAMES[chartAnswerOf(card)], exact: true })
      .press('Enter');
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(page.getByRole('status')).toHaveCount(0);
  }
}

test('an Advanced deck closed after 5 answers resumes at card 6 from Home and its summary covers all 20', async ({
  page,
  context,
}) => {
  test.setTimeout(60_000);
  await page.clock.setFixedTime(FIXED_TIME_MS);
  const origins = recordRequestOrigins(page);
  const deck = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: FIXED_TIME_MS,
    seed: clockSeed(FIXED_TIME_MS),
  });

  await page.goto('/');
  await page.getByRole('link', { name: 'Advanced drill' }).click();
  await play(page, deck.slice(0, 5), 0);
  await expect(page.locator('.deck-progress')).toHaveText('5 / 20');
  // The slot is written in the background after each stored answer; close once it holds position 5.
  await expect
    .poll(async () => {
      const values = (await readStore(page, 'progress')) as {
        deckId?: string;
        position?: number;
      }[];
      return values.find((v) => v.deckId === DECK_ID)?.position;
    })
    .toBe(5);
  await page.close();

  const reopened = await context.newPage();
  await reopened.clock.setFixedTime(FIXED_TIME_MS);
  const reopenedOrigins = recordRequestOrigins(reopened);
  await reopened.goto('/');
  await expect(reopened.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
  const resume = reopened.getByRole('link', { name: 'Resume deck' });
  await expect(resume).toBeVisible();
  await expect(resume).toHaveAccessibleDescription('Advanced · 15 cards left');

  await resume.press('Enter');
  await expect(reopened.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
  await expect(reopened.locator('.deck-progress')).toHaveText('5 / 20');
  const answers = (await readStore(reopened, 'answers')) as { deckId: string }[];
  expect(answers).toHaveLength(5);
  for (const answer of answers) expect(answer.deckId).toBe(DECK_ID);

  await play(reopened, deck.slice(5), 5);
  await expect(reopened.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeFocused();
  await expect(reopened.locator('.deck-progress')).toHaveText('20 / 20');
  const figure = (term: string) =>
    reopened
      .locator('dl.deck-summary div')
      .filter({ has: reopened.getByText(term, { exact: true }) })
      .locator('dd');
  await expect(figure('Correct')).toHaveText('20');
  await expect(figure('Accuracy')).toHaveText('100.0% (0 Acceptable)');
  expect(await readStore(reopened, 'answers')).toHaveLength(20);

  await reopened.getByRole('link', { name: 'Home', exact: true }).press('Enter');
  await expect(reopened.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
  await expect(reopened.getByRole('link', { name: 'Resume deck' })).toHaveCount(0);
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Resume deck journey');
  expectOnlyOrigin(reopenedOrigins, 'http://localhost:4173', 'Resume deck journey, reopened');
});
