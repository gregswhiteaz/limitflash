import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

const APP_ORIGIN = 'http://localhost:4173';

test('app shell loads with a visible root and no axe violations', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('LimitFlash');
  const root = page.locator('#app-root');
  await expect(root).toBeVisible();
  await expect(root.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
  await expectNoAxeViolations(page);
});

test('axe helper fails on a violation and passes when it is fixed', async ({ page }) => {
  const gif = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const html = (img: string) =>
    `<html lang="en"><head><title>Probe</title></head><body><main><h1>Probe</h1>${img}</main></body></html>`;

  await page.setContent(html(`<img src="${gif}">`));
  await expect(expectNoAxeViolations(page)).rejects.toThrow(/image-alt/);

  await page.setContent(html(`<img src="${gif}" alt="">`));
  await expectNoAxeViolations(page);
});

test('app shell requests only its own origin', async ({ page }) => {
  const origins: string[] = [];
  page.on('request', (request) => origins.push(new URL(request.url()).origin));

  await page.goto('/', { waitUntil: 'load' });

  expect(origins.length).toBeGreaterThan(0);
  expect(new Set(origins)).toEqual(new Set([APP_ORIGIN]));
});

test("Home's only interactive controls are the registered activity entries", async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#app-root')).toBeVisible();

  const selector = ':is(button, a[href], input, select, textarea, [role=button], [tabindex])';
  await expect(page.locator(`#root ${selector}`)).toHaveCount(7);
  const nav = page.locator('nav[aria-label="Activities"]');
  await expect(nav.locator(selector)).toHaveCount(7);
  await expect(nav.getByRole('link')).toHaveText([
    'Learn',
    'Basic drill',
    'Advanced drill',
    'Focus drill',
    'Chart',
    'Progress',
    'Settings',
  ]);
});

// TASK-2.15 AC#2, AC#4: TLH Trainer's dark palette and system font stack, with no web font loaded.
test("Home uses TLH Trainer's background, text colour and font with no font request", async ({
  page,
}) => {
  const fonts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fonts.push(request.url());
  });

  await page.goto('/', { waitUntil: 'load' });
  await expect(
    page.locator('#app-root').getByRole('heading', { level: 1, name: 'LimitFlash' }),
  ).toBeVisible();

  const body = await page.evaluate(() => {
    const style = getComputedStyle(document.body);
    return {
      backgroundColor: style.backgroundColor,
      color: style.color,
      fontFamily: style.fontFamily,
    };
  });
  expect(body).toEqual({
    backgroundColor: 'rgb(14, 15, 18)',
    color: 'rgb(242, 243, 245)',
    fontFamily: 'system-ui, sans-serif',
  });
  expect(fonts).toEqual([]);
});
