import { expect, test } from '@playwright/test';

// TASK-6.12: a double-click on Start practice never answers lesson card 1 (500 ms guard on its answers).

test('a double-click on Start practice does not answer lesson card 1', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Learn' }).click();
  await page.getByRole('button', { name: '1 Hand tiers' }).click();
  const next = page.getByRole('button', { name: 'Next' });
  const position = page.getByText(/^\d+ \/ \d+$/);
  while ((await next.count()) > 0) {
    const before = await position.textContent();
    await next.click();
    await expect(position).not.toHaveText(before ?? '');
  }

  await page.getByRole('button', { name: 'Start practice' }).dblclick();

  await expect(page.getByText('1 / 5')).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.locator('.tier-answers button')).toHaveText([
    'Premium',
    'Strong',
    'Playable',
    'Speculative',
    'Trash',
  ]);

  await page.waitForTimeout(600);
  await page.getByRole('button', { name: 'Premium', exact: true }).click();
  await expect(page.getByRole('status')).toHaveCount(1);
});
