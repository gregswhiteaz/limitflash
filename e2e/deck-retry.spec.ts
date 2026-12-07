import { expect, test, type Page } from '@playwright/test';
import { formatCard } from '../src/core/cards/cards';
import { buildBasicDeck, type BasicDeckCard } from '../src/core/deck/deck';
import { retryCard } from '../src/core/deck/retry';
import { gradeBasic } from '../src/core/grade/grade';
import { clockSeed } from '../src/core/random/random';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../src/core/tier/tier';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// TASK-7.5 (REQ-023.4–.7, AC#1): a Basic card answered Wrong comes back once after 3 other cards, the progress total
// grows to 21, the summary lists the retry apart, and the retry is stored flagged without moving the card's box.

const FIXED_TIME_MS = Date.UTC(2026, 0, 1);

/** The raw value of `key` in `storeName`, or every value when `key` is null, read in the page. */
function readRaw(page: Page, storeName: string, key: string | null): Promise<unknown> {
  return page.evaluate(
    ([name, k]) =>
      new Promise<unknown>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const objects = db.transaction(name, 'readonly').objectStore(name);
          const request = k === null ? objects.getAll() : objects.get(k);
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
    [storeName, key] as const,
  );
}

/** Class of two shown card codes, higher rank first: 'TT', 'K6s', 'K7o'. */
function classOf([a = '', b = '']: readonly string[]): string {
  if (a.charAt(0) === b.charAt(0)) return a.charAt(0) + b.charAt(0);
  return a.charAt(0) + b.charAt(0) + (a.charAt(1) === b.charAt(1) ? 's' : 'o');
}

test('a card answered Wrong comes back once after 3 other cards and the deck ends after 21 cards', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.clock.setFixedTime(FIXED_TIME_MS);
  const origins = recordRequestOrigins(page);
  const seed = clockSeed(FIXED_TIME_MS);
  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: FIXED_TIME_MS, seed });
  const missed = deck[1] as BasicDeckCard;
  const wrongTier = TIERS.find((t) => gradeBasic(missed.hand, t).grade === 'wrong') as Tier;
  const retryCodes = retryCard(missed, seed, 0).cards.map(formatCard);

  await page.goto('/');
  await page.getByRole('link', { name: 'Basic drill' }).click();
  const progress = page.locator('.deck-progress');
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  await expect(progress).toHaveText('0 / 20');

  const shown: string[][] = [];
  for (let i = 0; i < 21; i++) {
    await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    const codes = await holeCards.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('data-card') ?? ''),
    );
    shown.push(codes);
    const tier = i === 1 ? wrongTier : tierOf(classOf(codes));
    await page.getByRole('button', { name: TIER_NAMES[tier], exact: true }).press('Enter');
    await expect(page.getByRole('status')).toBeVisible();
    if (i === 1) await expect(progress).toHaveText('2 / 21');
    if (i === 5) await expect(page.getByRole('status')).toHaveText('Correct');
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(page.getByRole('status')).toHaveCount(0);
  }

  expect(shown.slice(0, 5)).toEqual(deck.slice(0, 5).map((c) => c.cards.map(formatCard)));
  expect(shown[5]).toEqual(retryCodes);
  expect(classOf(shown[5] ?? [])).toBe(missed.hand);
  expect(shown.slice(6)).toEqual(deck.slice(5).map((c) => c.cards.map(formatCard)));

  await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeFocused();
  await expect(progress).toHaveText('21 / 21');
  await expect(holeCards).toHaveCount(0);
  const figure = (term: string) =>
    page
      .locator('dl.deck-summary div')
      .filter({ has: page.getByText(term, { exact: true }) })
      .locator('dd');
  await expect(figure('Accuracy')).toHaveText('95.0% (0 Acceptable)');
  await expect(figure('Correct')).toHaveText('19');
  await expect(figure('Wrong')).toHaveText('1');
  await expect(page.getByRole('heading', { level: 2, name: 'Retry cards' })).toBeVisible();
  const retryRows = page.locator('ul.retry-cards li');
  await expect(retryRows).toHaveCount(1);
  await expect(retryRows.locator('[data-part="tag"]')).toHaveText('Retry');
  await expect(retryRows.locator('[data-part="hand"]')).toHaveText(missed.hand);
  await expect(retryRows.locator('[data-part="grade"]')).toHaveText('Correct');

  await expect
    .poll(async () => ((await readRaw(page, 'answers', null)) as unknown[]).length)
    .toBe(21);
  const answers = (await readRaw(page, 'answers', null)) as { retry: boolean; hand: string }[];
  const retries = answers.filter((a) => a.retry);
  expect(retries).toHaveLength(1);
  expect(retries[0]?.hand).toBe(missed.hand);
  expect(await readRaw(page, 'schedules', missed.key)).toEqual({
    box: 1,
    dueAt: FIXED_TIME_MS,
    answeredAt: FIXED_TIME_MS,
  });
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Basic deck retry journey');
});
