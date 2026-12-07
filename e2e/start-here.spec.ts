import { expect, test, type Page } from '@playwright/test';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// TASK-3.5 (REQ-010.4, REQ-010.5): Home marks Learn "Start here" on a fresh install until a card is answered, and
// the marker stays gone after the app is closed and opened again.

const activities = (page: Page) => page.getByRole('navigation', { name: 'Activities' });
const learnLink = (page: Page) =>
  activities(page).getByRole('link', { name: 'Learn', exact: true });
const startHere = (page: Page) => page.getByText('Start here', { exact: true });

async function openHome(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
}

test('fresh install marks Learn Start here until one Basic card is answered, also after relaunch', async ({
  page,
  context,
}) => {
  const origins = recordRequestOrigins(page);
  await openHome(page);
  const learnItem = activities(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Learn', exact: true }) });
  await expect(learnItem.getByText('Start here', { exact: true })).toBeVisible();
  await expect(learnLink(page)).toHaveAccessibleName('Learn');
  await expect(learnLink(page)).toHaveAccessibleDescription('Start here');

  await page.getByRole('link', { name: 'Basic drill' }).click();
  await page.getByRole('button', { name: 'Premium', exact: true }).press('Enter');
  await expect(page.getByRole('status')).toBeVisible();
  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
  await expect(startHere(page)).toHaveCount(0);
  await expect(learnLink(page)).toHaveAccessibleDescription('');
  await page.close();

  const reopened = await context.newPage();
  const reopenedOrigins = recordRequestOrigins(reopened);
  await openHome(reopened);
  await expect(learnLink(reopened)).toBeVisible();
  await expect(startHere(reopened)).toHaveCount(0);
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Start here journey');
  expectOnlyOrigin(reopenedOrigins, 'http://localhost:4173', 'Start here journey, reopened');
});
