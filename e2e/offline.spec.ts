import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import {
  APP_URL,
  cachedUrls,
  recordNetwork,
  relaunchOffline,
  waitForServiceWorkerControl,
} from './support/offline';

const DIST = join(import.meta.dirname, '..', 'dist');
const home = (page: Page) => page.getByRole('heading', { level: 1, name: 'LimitFlash' });

/** Every file the build wrote, except the service worker itself, as URLs under the app. */
function builtAssetUrls(): string[] {
  return readdirSync(DIST, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(DIST, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .filter((file) => file !== 'sw.js')
    .map((file) => APP_URL + file)
    .sort();
}

test.describe('with the service worker', () => {
  test.use({ serviceWorkers: 'allow' });

  test('after one online visit the app launches offline at /limitflash/ and opens every screen from the cache', async ({
    context,
    page,
  }) => {
    await page.goto(APP_URL);
    await expect(home(page)).toBeVisible();
    expect(await waitForServiceWorkerControl(page)).toEqual({
      scope: APP_URL,
      scriptURL: `${APP_URL}sw.js`,
      state: 'activated',
    });
    const built = builtAssetUrls();
    expect(built).toEqual(
      expect.arrayContaining([
        `${APP_URL}index.html`,
        `${APP_URL}manifest.webmanifest`,
        `${APP_URL}icons/apple-touch-icon-180.png`,
        `${APP_URL}icons/icon-192.png`,
        `${APP_URL}icons/icon-512.png`,
      ]),
    );
    expect(built.some((url) => /\/assets\/[^/]+\.js$/.test(url))).toBe(true);
    expect(built.some((url) => /\/assets\/[^/]+\.css$/.test(url))).toBe(true);
    expect(await cachedUrls(page)).toEqual(built);
    await page.close();

    const offline = await relaunchOffline(context);
    const network = recordNetwork(offline);
    await offline.goto(APP_URL);
    await expect(home(offline)).toBeVisible();
    expect(await offline.evaluate(() => navigator.onLine)).toBe(false);

    const entries = offline.getByRole('navigation', { name: 'Activities' }).getByRole('link');
    const count = await entries.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const href = (await entries.nth(i).getAttribute('href')) ?? '';
      await entries.nth(i).click();
      await expect(offline).toHaveURL(APP_URL + href);
      await expect(offline.getByRole('link', { name: 'Back to Home' })).toBeVisible();
      await expect(offline.getByRole('heading', { level: 1 })).toBeVisible();
      await offline.getByRole('link', { name: 'Back to Home' }).click();
      await expect(home(offline)).toBeVisible();
    }

    await offline.getByRole('link', { name: 'Basic drill' }).click();
    await offline.getByRole('button', { name: 'Premium' }).click();
    await expect(offline.getByRole('status')).toHaveText(
      /^(Correct|Acceptable|Wrong|Wrong — Major)$/,
    );

    expect(network.failed).toEqual([]);
    expect(network.notFromWorker).toEqual([]);
    expect(network.urls.length).toBeGreaterThan(0);
    for (const url of network.urls) expect(url.startsWith(APP_URL), url).toBe(true);
  });
});
