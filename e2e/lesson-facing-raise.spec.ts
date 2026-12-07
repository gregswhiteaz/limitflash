import { expect, test } from '@playwright/test';
import { APP_URL } from './support/offline';

// TASK-3.7 (REQ-012.3, AC#4): lesson 5's raise practice is dealt on a fresh profile with only level 1 unlocked.

test('on a fresh profile reading lesson 5 and answering its 5 raise practice cards ticks it on Learn', async ({
  page,
}) => {
  await page.goto(APP_URL);
  await page.getByRole('link', { name: 'Learn' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await page.getByRole('button', { name: '5 Facing a raise' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Facing a raise' })).toBeVisible();

  const next = page.getByRole('button', { name: 'Next' });
  const position = page.getByText(/^\d+ \/ \d+$/);
  while ((await next.count()) > 0) {
    const before = await position.textContent();
    await next.click();
    await expect(position).not.toHaveText(before ?? '');
  }
  await page.getByRole('button', { name: 'Start practice' }).click();

  const answers = page.getByRole('group', { name: 'Your action' }).getByRole('button');
  for (let card = 1; card <= 5; card++) {
    await expect(page.getByText(`${card} / 5`)).toBeVisible();
    await expect(page.locator('[data-part="action-line"]')).toContainText('raises');
    await answers.first().press('Enter');
    await page.getByRole('button', { name: 'Continue' }).click();
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await expect(
    page.getByRole('status').filter({ hasText: 'Facing a raise completed' }),
  ).toBeVisible();
  const item = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: '5 Facing a raise' }) });
  await expect(item.getByText('Completed', { exact: true })).toBeVisible();
});
