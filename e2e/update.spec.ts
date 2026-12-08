import { expect, test, type Page } from '@playwright/test';
import { recordRequestOrigins } from './support/layout';
import { waitForServiceWorkerControl } from './support/offline';
import {
  deployNextBuild,
  readDatabase,
  restoreBuildN,
  rewriteAsVersion1,
  UPDATE_PORTS,
  updateBrowser,
} from './support/update-builds';

// TASK-2.10 (REQ-053.1, REQ-053.3): build N, then N+1 at the same origin. Home offers N+1, Reload loads it, and
// every stored value survives the update and the schema 1 → 2 migration it runs.

const TICK = { lessonId: 'lesson-1', completedAt: 1765000000000 };

test.use({
  serviceWorkers: 'allow',
  baseURL: async ({ browserName }, use) => {
    await use(`http://localhost:${String(UPDATE_PORTS[updateBrowser(browserName)])}`);
  },
});
test.describe.configure({ mode: 'serial' });

test.beforeEach(({ browserName }) => restoreBuildN(updateBrowser(browserName)));

const home = (page: Page) => page.getByRole('heading', { level: 1, name: 'LimitFlash' });
const updateText = (page: Page) => page.getByText('Update available');

async function backHome(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(home(page)).toBeVisible();
}

/** Reloads, then awaits the registration's update check (A-6). */
async function reloadAndCheck(page: Page): Promise<void> {
  await page.reload();
  await expect(home(page)).toBeVisible();
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
  });
}

const hasWaiting = (page: Page) =>
  page.evaluate(async () => (await navigator.serviceWorker.ready).waiting !== null);

const precaches = (page: Page) =>
  page.evaluate(async () =>
    (await caches.keys()).filter((name) => name.startsWith('limitflash-precache-')),
  );

test('Home offers build N+1, Reload loads it, and every stored value survives the update and its migration', async ({
  browserName,
  page,
}) => {
  test.setTimeout(60_000);
  const browser = updateBrowser(browserName);
  const origin = `http://localhost:${String(UPDATE_PORTS[browser])}`;
  const origins = recordRequestOrigins(page);

  // 1. Build N installs and takes control.
  await page.goto('/limitflash/');
  await expect(home(page)).toBeVisible();
  expect((await waitForServiceWorkerControl(page)).state).toBe('activated');

  // 2. AC#2: no newer build, no notice.
  await reloadAndCheck(page);
  await expect(home(page)).toBeVisible();
  await expect(updateText(page)).toHaveCount(0);
  expect(await hasWaiting(page)).toBe(false);

  // 3. Store an answer, a setting and a lesson tick with build N.
  await page.getByRole('link', { name: 'Basic drill' }).click();
  await page.getByRole('button', { name: 'Premium' }).click();
  await expect(page.getByRole('status')).toBeVisible();
  await backHome(page);
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('radio', { name: '30 cards' }).check();
  await expect(page.getByRole('radio', { name: '30 cards' })).toBeChecked();
  await backHome(page);
  await page.evaluate(
    (tick) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const t = db.transaction(['lessonTicks'], 'readwrite');
          t.objectStore('lessonTicks').put(tick, tick.lessonId);
          t.oncomplete = () => {
            db.close();
            resolve();
          };
          t.onabort = () => {
            db.close();
            reject(t.error);
          };
        };
      }),
    TICK,
  );

  // 4. AC#1: N+1 is served; it installs and waits, and Home offers it.
  const v1 = deployNextBuild(browser);
  await reloadAndCheck(page);
  await expect(page.getByRole('status').filter({ hasText: 'Update available' })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
  expect(await hasWaiting(page)).toBe(true);
  const both = await precaches(page);
  expect(both).toHaveLength(2);
  expect(both).toContain(`limitflash-precache-${v1}`);
  await expect(page.locator('meta[name="limitflash-e2e-build"]')).toHaveCount(0);

  // 5. Everything build N stored.
  const before = await readDatabase(page);
  expect(before.version).toBe(2);
  const answers = before.stores.answers?.values ?? [];
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({ schemaVersion: 2, retry: false });
  expect(before.stores.settings?.values).toEqual([expect.objectContaining({ deckSize: 30 })]);
  expect(before.stores.lessonTicks).toEqual({ keys: ['lesson-1'], values: [TICK] });

  // 6. AC#5: the stored data goes back to its version 1 shape, so N+1's launch migrates it.
  await rewriteAsVersion1(page, before);
  const old = await readDatabase(page);
  expect(old.version).toBe(1);
  expect(old.stores.answers?.values).toHaveLength(1);
  expect(old.stores.answers?.values[0]).toMatchObject({ schemaVersion: 1 });
  expect(old.stores.answers?.values[0]).not.toHaveProperty('retry');

  // 7. AC#3: Reload loads N+1 and the notice is gone.
  await page.getByRole('button', { name: 'Reload' }).click();
  await expect(page.locator('meta[name="limitflash-e2e-build"]')).toHaveAttribute('content', 'n1');
  await expect(home(page)).toBeVisible();
  await expect(updateText(page)).toHaveCount(0);
  expect(await precaches(page)).toEqual([`limitflash-precache-${v1}`]);
  expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  // 8. AC#4, AC#5: every stored value is still there, migrated to version 2.
  const after = await readDatabase(page);
  expect(after.version).toBe(2);
  expect(Object.keys(after.stores)).toEqual(Object.keys(before.stores));
  for (const [name, { keys, values }] of Object.entries(before.stores)) {
    const kept = after.stores[name] ?? { keys: [], values: [] };
    keys.forEach((key, i) => {
      const at = kept.keys.findIndex((k) => JSON.stringify(k) === JSON.stringify(key));
      expect(at, `${name} ${JSON.stringify(key)}`).toBeGreaterThanOrEqual(0);
      expect(kept.values[at], `${name} ${JSON.stringify(key)}`).toEqual(values[i]);
    });
  }
  expect(after.stores.answers?.values).toHaveLength(answers.length);
  await expect(page.getByRole('link', { name: 'Resume deck' })).toBeVisible();
  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByRole('radio', { name: '30 cards' })).toBeChecked();
  await backHome(page);
  await page.getByRole('link', { name: 'Learn' }).click();
  await expect(page.locator('#lesson-tick-lesson-1')).toBeVisible();

  // 9. DoD#6: no request left the origin.
  expect([...new Set(origins)]).toEqual([origin]);
});
