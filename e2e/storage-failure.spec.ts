import { expect, test, type Page } from '@playwright/test';
import { recordRequestOrigins } from './support/layout';
import { seedUnreadableProgress } from './support/storage-faults';

// TASK-2.7 (REQ-043.4, REQ-043.7): unreadable stored progress shows a message with Retry and a confirmed Reset that
// keeps readable settings; nothing crashes and nothing leaves the origin.

const SETTINGS = { deckSize: 30, timer: '5s' };

/** The raw answers count and settings value in the app's database. */
const raw = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ answers: number; settings: unknown }>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const t = db.transaction(['answers', 'settings'], 'readonly');
          const count = t.objectStore('answers').count();
          const settings = t.objectStore('settings').get('settings');
          t.oncomplete = () => {
            db.close();
            resolve({ answers: count.result, settings: settings.result as unknown });
          };
          t.onabort = () => reject(t.error);
        };
      }),
  );

test('unreadable progress offers Retry and a confirmed Reset that keeps settings, with no page error', async ({
  page,
}) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  const origins = recordRequestOrigins(page);
  const home = page.getByRole('heading', { level: 1, name: 'LimitFlash' });
  const message = page.getByRole('heading', { level: 1, name: "Your progress couldn't be loaded" });
  const confirmation = page.getByRole('heading', { level: 1, name: 'Reset progress?' });
  const expectMessage = async () => {
    await expect(message).toBeVisible();
    await expect(page.getByRole('button')).toHaveText(['Retry', 'Reset']);
    await expect(home).toHaveCount(0);
  };

  await page.goto('/limitflash/');
  await expect(home).toBeVisible();
  await seedUnreadableProgress(page, SETTINGS);
  await page.reload();
  await expectMessage();

  await page.getByRole('button', { name: 'Retry' }).click();
  await expectMessage();

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(confirmation).toBeVisible();
  await expect(page.getByText('Your settings are kept.')).toBeVisible();
  await expect(page.getByRole('button')).toHaveText(['Cancel', 'Reset']);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expectMessage();
  expect((await raw(page)).answers).toBe(1);

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(confirmation).toBeVisible();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(home).toBeVisible();
  expect(await raw(page)).toStrictEqual({ answers: 0, settings: SETTINGS });

  await page.reload();
  await expect(home).toBeVisible();
  await expect(message).toHaveCount(0);

  expect(pageErrors).toStrictEqual([]);
  expect(origins.length).toBeGreaterThan(0);
  expect(new Set(origins)).toStrictEqual(new Set([new URL(page.url()).origin]));
});
