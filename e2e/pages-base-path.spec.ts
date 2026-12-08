import { expect, test, type Page } from '@playwright/test';

const PRODUCTION_URL = 'http://localhost:4173/limitflash/';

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

test('picking Basic drill under /limitflash/ deals a card, grades a pick and Back to Home returns', async ({
  page,
}) => {
  const traffic = recordTraffic(page);

  await page.goto(PRODUCTION_URL, { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  await page.getByRole('link', { name: 'Basic drill' }).click();
  await expect(page).toHaveURL(`${PRODUCTION_URL}#/basic`);
  await expect(page.getByRole('heading', { level: 1, name: 'Basic drill' })).toBeVisible();
  const cards = page.locator('[data-card]');
  await expect(cards).toHaveCount(2);
  for (const code of await cards.evaluateAll((els) =>
    els.map((el) => el.getAttribute('data-card')),
  )) {
    expect(code).toMatch(/^[2-9TJQKA][cdhs]$/);
  }
  await expect(page.getByRole('button')).toHaveText([
    'End deck',
    'Premium',
    'Strong',
    'Playable',
    'Speculative',
    'Trash',
  ]);

  await page.getByRole('button', { name: 'Premium' }).click();
  await expect(page.getByRole('status')).toHaveText(/^(Correct|Acceptable|Wrong|Wrong — Major)$/);
  const feedback = page.getByRole('region', { name: 'Feedback' });
  await expect(feedback).toContainText(/Hand's tier\s*(Premium|Strong|Playable|Speculative|Trash)/);
  await expect(page.getByRole('button')).toHaveText(['End deck', 'Continue']);

  const answers = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(cards).toHaveCount(2);
  await expect(page.getByRole('button')).toHaveText(['End deck', ...answers]);

  await page.getByRole('button', { name: 'Premium' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toBeVisible();
  const continueButton = page.getByRole('button', { name: 'Continue' });
  await expect(continueButton).toBeVisible();
  // Wait until Feedback has focused Continue (its Enter handling is ready) before pressing Enter.
  await expect(continueButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('button')).toHaveText(['End deck', ...answers]);

  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  expectAllUnder(traffic, PRODUCTION_URL);
});
