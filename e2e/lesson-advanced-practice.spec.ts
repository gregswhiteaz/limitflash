import { expect, test } from '@playwright/test';
import { APP_URL } from './support/offline';

// TASK-3.6 (REQ-012.4): reading lesson 2 and answering its 5 Advanced practice cards ticks it on Learn.

test('reading lesson 2 and answering its 5 practice cards ticks it on Learn', async ({ page }) => {
  await page.goto(APP_URL);
  await page.getByRole('link', { name: 'Learn' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await page.getByRole('button', { name: '2 Position and seat groups' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Position and seat groups' }),
  ).toBeVisible();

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
    await answers.first().press('Enter');
    await page.getByRole('button', { name: 'Continue' }).click();
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await expect(
    page.getByRole('status').filter({ hasText: 'Position and seat groups completed' }),
  ).toBeVisible();
  const item = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: '2 Position and seat groups' }) });
  await expect(item.getByText('Completed', { exact: true })).toBeVisible();
});
