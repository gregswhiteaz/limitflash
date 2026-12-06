import { expect, test } from '@playwright/test';

const DEPLOYED_URL = process.env.DEPLOYED_URL;

test('deployed site shows Home with the LimitFlash heading', async ({ page }) => {
  test.skip(!DEPLOYED_URL, 'runs only against a deployed site: set DEPLOYED_URL');
  test.setTimeout(90_000);

  // Retries the load as well as the check, to ride out CDN propagation right after a deploy.
  await expect(async () => {
    await page.goto(DEPLOYED_URL ?? '');
    await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible({
      timeout: 5_000,
    });
  }).toPass({ timeout: 60_000 });
});
