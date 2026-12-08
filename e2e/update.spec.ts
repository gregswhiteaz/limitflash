import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { TIER_NAMES, tierOf } from '../src/core/tier/tier';
import { ROUTES } from '../src/ui/routes';
import { recordRequestOrigins } from './support/layout';
import { waitForServiceWorkerControl } from './support/offline';
import {
  deployNextBuild,
  pristineDir,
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

// TASK-7.10 (REQ-053.2): a deck in progress on build N is never reloaded, survives another window's Reload into
// N+1 (which deletes N's precache and claims every window), and Home offers N+1 once the deck ends.

/** Class of two shown card codes, higher rank first: 'TT', 'K6s', 'K7o'. */
function classOf([a = '', b = '']: readonly string[]): string {
  if (a.charAt(0) === b.charAt(0)) return a.charAt(0) + b.charAt(0);
  return a.charAt(0) + b.charAt(0) + (a.charAt(1) === b.charAt(1) ? 's' : 'o');
}

test("a deck in progress keeps build N through an update and another window's Reload, then Home offers the update", async ({
  browserName,
  page,
}) => {
  test.setTimeout(90_000);
  const browser = updateBrowser(browserName);
  const origin = `http://localhost:${String(UPDATE_PORTS[browser])}`;
  const origins = recordRequestOrigins(page);
  const marker = page.locator('meta[name="limitflash-e2e-build"]');
  const deckWindow = () => page.evaluate(() => Reflect.get(window, '__deckWindow') === true);

  // 1. Window A runs build N under its worker.
  await page.goto('/limitflash/');
  await expect(home(page)).toBeVisible();
  expect((await waitForServiceWorkerControl(page)).state).toBe('activated');

  // 2. Every page error, failed request and error response in A; a marker a reload would clear (A-2).
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`pageerror ${error.message}`));
  page.on('requestfailed', (request) =>
    problems.push(`requestfailed ${request.url()} ${request.failure()?.errorText ?? ''}`),
  );
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${String(response.status())} ${response.url()}`);
  });
  await page.evaluate(() => Reflect.set(window, '__deckWindow', true));

  // 3. Answer 4 cards of a Basic deck with their correct tier; the 5th card is dealt.
  const progress = page.locator('.deck-progress');
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  const shownCards = () =>
    holeCards.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-card') ?? ''));
  const answerCard = async (answered: number): Promise<void> => {
    await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    const hand = classOf(await shownCards());
    await page.getByRole('button', { name: TIER_NAMES[tierOf(hand)], exact: true }).press('Enter');
    await expect(page.getByRole('status')).toContainText('Correct');
    await expect(progress).toHaveText(`${String(answered)} / 20`);
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(page.getByRole('status')).toHaveCount(0);
  };
  await page.getByRole('link', { name: 'Basic drill' }).click();
  await expect(progress).toHaveText('0 / 20');
  for (let answered = 1; answered <= 4; answered++) await answerCard(answered);
  await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
  const fifth = await shownCards();
  expect(fifth).toHaveLength(2);
  const expectStillAtCardFive = async (): Promise<void> => {
    expect(await deckWindow()).toBe(true);
    await expect(marker).toHaveCount(0);
    await expect(progress).toHaveText('4 / 20');
    expect(await shownCards()).toEqual(fifth);
  };

  // 4. N+1 is served and A's registration finds it (A-1); it installs and waits.
  const v1 = deployNextBuild(browser);
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
  });
  await expect.poll(() => hasWaiting(page), { timeout: 15_000 }).toBe(true);

  // 5. AC#1: A did not reload and the deck is still at card 5.
  await expectStillAtCardFive();
  await expect(updateText(page)).toHaveCount(0);

  // 6. Window B opens build N, sees the notice and picks Reload into N+1, which deletes N's precache and claims A.
  const other = await page.context().newPage();
  const otherOrigins = recordRequestOrigins(other);
  await other.goto('/limitflash/');
  await expect(other.getByRole('status').filter({ hasText: 'Update available' })).toBeVisible({
    timeout: 15_000,
  });
  await other.getByRole('button', { name: 'Reload' }).click();
  await expect(other.locator('meta[name="limitflash-e2e-build"]')).toHaveAttribute('content', 'n1');
  await expect(home(other)).toBeVisible();
  expect(await precaches(other)).toEqual([`limitflash-precache-${v1}`]);
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller?.state ?? 'none'))
    .toBe('activated');

  // 7. AC#3: A is still the same page at card 5.
  await expectStillAtCardFive();

  // 8. A finishes the deck; every card was dealt by build N.
  for (let answered = 5; answered <= 20; answered++) await answerCard(answered);
  await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
  await expect(progress).toHaveText('20 / 20');
  expect((await readDatabase(page)).stores.answers?.values).toHaveLength(20);
  expect(await deckWindow()).toBe(true);
  await expect(marker).toHaveCount(0);

  // 9. AC#2: Home offers the update after the deck.
  await backHome(page);
  await expect(page.getByRole('status').filter({ hasText: 'Update available' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();

  // 10. AC#3: every screen A can open loads, with no page error, failed request or error response.
  for (const { label } of ROUTES) {
    await page.getByRole('link', { name: label, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: label, exact: true })).toBeVisible();
    await backHome(page);
  }
  expect(await deckWindow()).toBe(true);
  expect(problems).toEqual([]);

  // 11. AC#3's condition: build N is one script bundle, so deleting its precache strands no lazy chunk.
  const scripts = readdirSync(join(pristineDir(browser), 'assets')).filter((name) =>
    name.endsWith('.js'),
  );
  expect(
    scripts,
    'AC#3: the build must stay one JS bundle; the worker activate deletes the old precache, so a lazy chunk of an open window could fail to load',
  ).toHaveLength(1);

  // 12. DoD#6: no request left the origin.
  expect([...new Set([...origins, ...otherOrigins])]).toEqual([origin]);
});
