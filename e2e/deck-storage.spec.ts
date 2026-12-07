import { expect, test, type Page } from '@playwright/test';
import { clockSeed } from '../src/core/random/random';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// TASK-7.15 (REQ-057.1, REQ-028.1, REQ-042.4): a Basic deck stores its deck record, each answer is stored before
// its feedback shows, and the answers survive closing the page.

const FIXED_TIME_MS = Date.UTC(2026, 0, 1); // 1767225600000
const DECK_ID = `deck-${String(FIXED_TIME_MS)}-${String(clockSeed(FIXED_TIME_MS))}`;
const TIER_TEXTS = ['Premium', 'Strong', 'Playable'];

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

test('a Basic deck stores its record and each answer before the feedback, and 3 answers survive closing the page', async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(FIXED_TIME_MS);
  const origins = recordRequestOrigins(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Basic drill' }).click();

  for (const [i, tier] of TIER_TEXTS.entries()) {
    await page.getByRole('button', { name: tier, exact: true }).press('Enter');
    await expect(page.getByRole('status')).toBeVisible();
    expect(await readStore(page, 'answers'), `after answer ${String(i + 1)}`).toHaveLength(i + 1);
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(page.getByRole('status')).toHaveCount(0);
  }
  await page.close();

  const reopened = await context.newPage();
  await reopened.clock.setFixedTime(FIXED_TIME_MS);
  const reopenedOrigins = recordRequestOrigins(reopened);
  await reopened.goto('/');
  await expect(reopened.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  const answers = (await readStore(reopened, 'answers')) as { deckId: string }[];
  expect(answers).toHaveLength(3);
  for (const answer of answers) expect(answer.deckId).toBe(DECK_ID);
  expect(await readStore(reopened, 'decks')).toEqual([
    {
      schemaVersion: 1,
      id: DECK_ID,
      mode: 'basic',
      size: 20,
      startedAt: FIXED_TIME_MS,
      endedAt: null,
      status: 'in-progress',
    },
  ]);
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Basic deck journey');
  expectOnlyOrigin(reopenedOrigins, 'http://localhost:4173', 'Basic deck journey, reopened');
});
