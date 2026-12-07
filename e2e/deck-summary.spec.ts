import { expect, test, type Page } from '@playwright/test';
import { ANSWER_NAMES, chartAnswer, legalAnswers, type Answer } from '../src/core/answer/answer';
import { formatCard } from '../src/core/cards/cards';
import { readCell } from '../src/core/chart/full-ring';
import { buildAdvancedDeck, type AdvancedDeckCard } from '../src/core/deck/deck';
import { wrongRow } from '../src/core/deck/deck-summary';
import { retryCard } from '../src/core/deck/retry';
import { gradeAdvanced } from '../src/core/grade/grade';
import { clockSeed } from '../src/core/random/random';
import { buildAnswerRecord } from '../src/core/record/answer-record';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// TASK-7.4 (REQ-027.1, REQ-027.2, REQ-027.4, REQ-057.2): an Advanced deck ends with its summary, the deck record is
// finished, and "Another deck" starts the next deck.

const FIXED_TIME_MS = Date.UTC(2026, 0, 1);
const WRONG_CARDS = 3;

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

/** The first legal answer graded Wrong. */
function wrongAnswer(card: AdvancedDeckCard): Answer {
  const answer = legalAnswers(card.spot).find(
    (a) => gradeAdvanced(card.spot, card.hand, a).grade === 'wrong',
  );
  if (answer === undefined) throw new Error(`No Wrong answer for ${card.key}`);
  return answer;
}

const chartAnswerOf = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;

test('an Advanced deck ends with its summary and Another deck starts the next deck', async ({
  page,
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
  const seed = clockSeed(FIXED_TIME_MS);
  const picks = deck.map((card, i) => (i < WRONG_CARDS ? wrongAnswer(card) : chartAnswerOf(card)));
  // TASK-7.5: each Wrong card comes back after 3 other cards and is answered with its chart answer.
  const retries = deck.slice(0, WRONG_CARDS).map((card, k) => retryCard(card, seed, k));
  const played = [
    ...deck.slice(0, 4).map((card, i) => ({ card, pick: picks[i] as Answer })),
    ...retries.map((card) => ({ card, pick: chartAnswerOf(card) })),
    ...deck.slice(4).map((card, i) => ({ card, pick: picks[i + 4] as Answer })),
  ];

  await page.goto('/');
  await page.getByRole('link', { name: 'Advanced drill' }).click();
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  const answers = page.getByRole('group', { name: 'Your action' });
  for (const [i, { card, pick }] of played.entries()) {
    await expect(answers.getByRole('button').first()).toBeVisible();
    expect(
      await holeCards.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-card'))),
      `card ${String(i)}`,
    ).toEqual(card.cards.map(formatCard));
    await answers.getByRole('button', { name: ANSWER_NAMES[pick], exact: true }).press('Enter');
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(page.getByRole('status')).toHaveCount(0);
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeFocused();
  await expect(page.locator('.deck-progress')).toHaveText('23 / 23');
  const figure = (term: string) =>
    page.locator('dl.deck-summary div').filter({ has: page.getByText(term, { exact: true }) });
  const major = deck
    .slice(0, WRONG_CARDS)
    .filter((card, i) => gradeAdvanced(card.spot, card.hand, picks[i] as Answer).major).length;
  await expect(figure('Accuracy').locator('dd')).toHaveText('85.0% (0 Acceptable)');
  await expect(figure('Correct').locator('dd')).toHaveText('17');
  await expect(figure('Acceptable').locator('dd')).toHaveText('0');
  await expect(figure('Wrong').locator('dd')).toHaveText('3');
  await expect(figure('Major').locator('dd')).toHaveText(String(major));
  await expect(figure('Median answer time').locator('dd')).toHaveText(/^\d+\.\d s$/);

  const expectedRows = deck.slice(0, WRONG_CARDS).map((card, i) =>
    wrongRow(
      buildAnswerRecord({
        mode: 'advanced',
        hand: card.hand,
        cards: card.cards,
        spot: card.spot,
        answer: picks[i] as Answer,
        answerMs: 0,
        answeredAt: FIXED_TIME_MS,
        deckId: 'deck',
        lessonId: null,
      }),
    ),
  );
  const shownRows = await page.locator('ul.wrong-cards li').evaluateAll((items) =>
    items.map((li) => ({
      hand: li.querySelector('[data-part="hand"]')?.textContent,
      spot: li.querySelector('[data-part="spot"]')?.textContent,
      answer: li.querySelector('[data-part="answer"]')?.textContent,
      chart: li.querySelector('[data-part="chart"]')?.textContent,
    })),
  );
  expect(shownRows).toEqual(expectedRows);

  const decks = (await readStore(page, 'decks')) as { status: string; endedAt: number | null }[];
  expect(decks).toHaveLength(1);
  expect(decks[0]).toMatchObject({ status: 'finished', endedAt: FIXED_TIME_MS });

  await page.getByRole('button', { name: 'Another deck' }).press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
  await expect(page.locator('.deck-progress')).toHaveText('0 / 20');
  await expect(holeCards).toHaveCount(2);
  await expect.poll(async () => (await readStore(page, 'decks')).length).toBe(2);
  const both = (await readStore(page, 'decks')) as { id: string; status: string }[];
  expect(both.filter((d) => d.status === 'in-progress')).toHaveLength(1);
  expect(both.filter((d) => d.status === 'finished')).toHaveLength(1);
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Advanced deck summary journey');
});
