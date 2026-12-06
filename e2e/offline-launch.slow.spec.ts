import { expect, test } from '@playwright/test';
import { APP_URL, relaunchOffline, waitForServiceWorkerControl } from './support/offline';

const BOUND_MS = 2000;

test.use({ serviceWorkers: 'allow' });

test('with the network off, Home is interactive within 2 s of launch', async ({
  context,
  page,
}) => {
  await page.goto(APP_URL);
  await waitForServiceWorkerControl(page);
  await page.close();
  const offline = await relaunchOffline(context);
  const start = Date.now();
  await offline.goto(APP_URL, { waitUntil: 'commit' });
  const entry = offline.getByRole('link', { name: 'Basic drill' });
  await expect(entry).toBeVisible({ timeout: BOUND_MS });
  await entry.click({ timeout: BOUND_MS });
  await expect(offline.getByRole('button', { name: 'Trash' })).toBeVisible({ timeout: BOUND_MS });
  // Interactive = the Home entry is visible and its click is handled; measured until the click lands.
  const elapsed = Date.now() - start;
  console.log(`offline launch to interactive: ${elapsed} ms`);
  expect(elapsed).toBeLessThanOrEqual(BOUND_MS);
});
