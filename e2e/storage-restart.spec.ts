import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { APP_URL } from './support/offline';
import type { Saved } from './support/storage-harness';
import { buildStorageHarness } from './support/storage-harness-bundle';

// TASK-2.5 (REQ-042.3, REQ-043.1, REQ-043.2, REQ-043.6): progress written through the storage interface survives
// a real browser restart on the same profile, persist() is asked once and refused, and nothing leaves the origin.

const ORIGIN = 'http://localhost:4173';

/** Init script: StorageManager.prototype.persist refuses and counts its calls in localStorage['lfPersistCalls']. */
function refusePersist(): void {
  Object.defineProperty(StorageManager.prototype, 'persist', {
    configurable: true,
    writable: true,
    value: () => {
      const calls = Number(localStorage.getItem('lfPersistCalls') ?? '0');
      localStorage.setItem('lfPersistCalls', String(calls + 1));
      return Promise.resolve(false);
    },
  });
}

const persistCalls = (page: Page) => page.evaluate(() => localStorage.getItem('lfPersistCalls'));

/** Runs `call` on the injected harness in `page`. */
const harnessCall = (page: Page, call: 'saveFixtures' | 'read') =>
  page.evaluate((name): Promise<Saved> => {
    const harness = window.__limitflashStorage;
    if (!harness) throw new Error('Storage harness not loaded');
    return harness[name]();
  }, call);

test('progress saved through the storage interface survives a browser restart and no request leaves the origin', async ({
  browser,
  playwright,
}, testInfo) => {
  const browserType = playwright[browser.browserType().name() as 'chromium' | 'webkit'];
  const harness = await buildStorageHarness();
  const requests: { url: string; body: Buffer | null }[] = [];
  const dir = await mkdtemp(join(tmpdir(), 'limitflash-storage-'));
  const contexts: BrowserContext[] = [];

  const launch = async (): Promise<{ context: BrowserContext; page: Page }> => {
    const context = await browserType.launchPersistentContext(dir, {
      viewport: testInfo.project.use.viewport ?? null,
      serviceWorkers: 'block',
    });
    contexts.push(context);
    await context.addInitScript(refusePersist);
    context.on('request', (request) =>
      requests.push({ url: request.url(), body: request.postDataBuffer() }),
    );
    const page = context.pages()[0] ?? (await context.newPage());
    await page.goto(APP_URL);
    await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
    await page.addScriptTag({ content: harness });
    return { context, page };
  };

  try {
    const first = await launch();
    await expect.poll(() => persistCalls(first.page)).toBe('1');
    const saved = await harnessCall(first.page, 'saveFixtures');
    expect(saved.answers).toHaveLength(3);
    await first.context.close();

    const second = await launch();
    const read = await harnessCall(second.page, 'read');
    expect(read).toStrictEqual(saved);
    expect(read.schedules).toStrictEqual({ 'basic:AKs': { due: 1765000000000, step: 2 } });
    expect(read.settings).toStrictEqual({ deckSize: 30, timer: '5s' });
    expect(read.persistent).toBe(false);
    expect(await persistCalls(second.page)).toBe('1');

    await second.page.getByRole('link', { name: 'Basic drill' }).click();
    await expect(second.page.getByRole('heading', { level: 1, name: 'Basic drill' })).toBeVisible();
    await expect(second.page.locator('[data-card]')).toHaveCount(2);
    await second.context.close();

    expect(requests.length).toBeGreaterThan(0);
    for (const { url, body } of requests) {
      expect(new URL(url).origin, url).toBe(ORIGIN);
      expect(body, url).toBeNull();
    }
  } finally {
    for (const context of contexts) await context.close();
    await rm(dir, { recursive: true, force: true });
  }
});
