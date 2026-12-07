import { expect, test, type Page } from '@playwright/test';
import { TIER_NAMES, tierOf } from '../src/core/tier/tier';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// TASK-7.3 (REQ-023.1, REQ-023.2, REQ-025.2): a Basic deck shows "<answered> / 20" under its heading and ends with
// "Deck complete" after its 20th card, now followed by the deck summary (TASK-7.4); opening the drill again starts a
// new deck.

const FIXED_TIME_MS = Date.UTC(2026, 0, 1);
const DECK_SIZE = 20;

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

/** Class of two shown card codes, higher rank first: 'TT', 'K6s', 'K7o'. */
function classOf([a = '', b = '']: readonly string[]): string {
  if (a.charAt(0) === b.charAt(0)) return a.charAt(0) + b.charAt(0);
  return a.charAt(0) + b.charAt(0) + (a.charAt(1) === b.charAt(1) ? 's' : 'o');
}

test('a Basic deck counts each answer and ends after its 20th card', async ({ page }) => {
  test.setTimeout(60_000);
  await page.clock.setFixedTime(FIXED_TIME_MS);
  const origins = recordRequestOrigins(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Basic drill' }).click();

  const progress = page.locator('.deck-progress');
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  await expect(progress).toHaveText('0 / 20');

  const shown = new Set<string>();
  for (let i = 0; i < DECK_SIZE; i++) {
    await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    const hand = classOf(
      await holeCards.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-card') ?? '')),
    );
    shown.add(hand);
    await page.getByRole('button', { name: TIER_NAMES[tierOf(hand)], exact: true }).press('Enter');
    await expect(page.getByRole('status')).toContainText('Correct');
    await expect(progress).toHaveText(`${String(i + 1)} / 20`);
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(page.getByRole('status')).toHaveCount(0);
  }
  expect(shown.size).toBe(DECK_SIZE);

  const heading = page.getByRole('heading', { level: 1, name: 'Deck complete' });
  const expectEnded = async (): Promise<void> => {
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(progress).toHaveText('20 / 20');
    await expect(holeCards).toHaveCount(0);
    await expect(page.getByRole('button')).toHaveText(['Another deck']);
  };
  await expectEnded();
  await page.keyboard.press('Enter');
  await expectEnded();
  expect(await readStore(page, 'answers')).toHaveLength(20);
  expect(await readStore(page, 'decks')).toHaveLength(1);

  await page.getByRole('link', { name: 'Back to Home' }).click();
  await page.getByRole('link', { name: 'Basic drill' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Basic drill' })).toBeVisible();
  await expect(progress).toHaveText('0 / 20');
  await expect(holeCards).toHaveCount(2);
  await expect.poll(async () => (await readStore(page, 'decks')).length).toBe(2);
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Basic deck end journey');
});
