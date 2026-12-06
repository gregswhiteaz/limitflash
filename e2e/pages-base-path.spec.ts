import { expect, test, type Page } from '@playwright/test';

const PRODUCTION_URL = 'http://localhost:4173/limitflash/';
const STUB_URL = 'http://localhost:4174/limitflash/';

interface Traffic {
  readonly requests: string[];
  readonly badResponses: string[];
  readonly failed: string[];
}

function recordTraffic(page: Page): Traffic {
  const traffic: Traffic = { requests: [], badResponses: [], failed: [] };
  page.on('request', (request) => traffic.requests.push(request.url()));
  page.on('response', (response) => {
    if (response.status() >= 400) {
      traffic.badResponses.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on('requestfailed', (request) => traffic.failed.push(request.url()));
  return traffic;
}

function expectAllUnder(traffic: Traffic, base: string): void {
  expect(traffic.requests.length).toBeGreaterThan(0);
  expect(traffic.requests.filter((url) => !url.startsWith(base))).toEqual([]);
  expect(traffic.badResponses).toEqual([]);
  expect(traffic.failed).toEqual([]);
}

test('production build serves Home and every asset under /limitflash/', async ({ page }) => {
  const traffic = recordTraffic(page);

  await page.goto(PRODUCTION_URL, { waitUntil: 'load' });

  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
  expectAllUnder(traffic, PRODUCTION_URL);
  const paths = traffic.requests.map((url) => new URL(url).pathname);
  expect(paths.some((path) => /^\/limitflash\/assets\/[^/]+\.js$/.test(path))).toBe(true);
  expect(paths.some((path) => /^\/limitflash\/assets\/[^/]+\.css$/.test(path))).toBe(true);
});

test('with a stub Basic drill registered, picking it under /limitflash/ opens the stub screen', async ({
  page,
}) => {
  const traffic = recordTraffic(page);

  await page.goto(STUB_URL, { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  await page.getByRole('link', { name: 'Basic drill' }).click();
  await expect(page).toHaveURL(`${STUB_URL}#/stub-basic`);
  await expect(page.getByRole('heading', { level: 1, name: 'Basic drill stub' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  expectAllUnder(traffic, STUB_URL);
});
