import { expect, test, type Locator, type Page } from '@playwright/test';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// TASK-3.9 (REQ-014.1, REQ-010.4): lessons never block drills. On a fresh install with Learn marked "Start here",
// Basic and level-1 Advanced cards open straight from Home with no lesson lock, gate or prompt.

const activities = (page: Page) => page.getByRole('navigation', { name: 'Activities' });
const homeHeading = (page: Page) => page.getByRole('heading', { level: 1, name: 'LimitFlash' });
const holeCards = (page: Page) => page.locator('ul[aria-label="Hole cards"] [data-card]');
const LEVEL_1_LINE =
  /^(You're first to act|Folded to you)\. You're on the (UTG|UTG\+1|MP|LJ|HJ|CO|BTN|SB)\.$/;

async function expectNoLessonGate(page: Page, name: string): Promise<void> {
  await expect(page.getByRole('dialog'), name).toHaveCount(0);
  await expect(page.getByRole('alertdialog'), name).toHaveCount(0);
  await expect(page.locator('dialog'), name).toHaveCount(0);
  await expect(page.locator('#app-root'), name).not.toHaveText(/lesson/i);
}

async function expectAllEnabled(buttons: Locator, count: number): Promise<void> {
  await expect(buttons).toHaveCount(count);
  for (let i = 0; i < count; i++) {
    await expect(buttons.nth(i)).toBeEnabled();
  }
}

test('a fresh install opens Basic and Advanced drills from Home with no lesson prompt, and both cards can be answered', async ({
  page,
}) => {
  const origins = recordRequestOrigins(page);
  await page.goto('/');
  await expect(homeHeading(page)).toBeVisible();
  const learnLink = activities(page).getByRole('link', { name: 'Learn', exact: true });
  const learnItem = activities(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Learn', exact: true }) });
  await expect(learnItem.getByText('Start here', { exact: true })).toBeVisible();
  await expect(learnLink).toHaveAccessibleDescription('Start here');

  await activities(page).getByRole('link', { name: 'Basic drill' }).click();
  await expect(page).toHaveURL(/#\/basic$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Basic drill' })).toBeVisible();
  await expect(holeCards(page)).toHaveCount(2);
  const tiers = page.getByRole('group', { name: 'Which tier is this hand?' }).getByRole('button');
  await expectAllEnabled(tiers, 5);
  await expectNoLessonGate(page, 'Basic drill first card');

  await page.getByRole('button', { name: 'Premium', exact: true }).press('Enter');
  await expect(page.getByRole('status')).toBeVisible();
  await expectNoLessonGate(page, 'Basic drill answered');

  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(homeHeading(page)).toBeVisible();

  await activities(page).getByRole('link', { name: 'Advanced drill' }).click();
  await expect(page).toHaveURL(/#\/advanced$/);
  await page.getByRole('button', { name: 'Yes, discard it' }).press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Advanced drill' })).toBeVisible();
  await expect(holeCards(page)).toHaveCount(2);
  const actions = page.getByRole('group', { name: 'Your action' });
  await expectAllEnabled(actions.getByRole('button'), 3);
  await expect(page.locator('[data-part="action-line"]')).toHaveText(LEVEL_1_LINE);
  await expect(page.locator('[data-action]:not([data-action="fold"])')).toHaveCount(0);
  await expectNoLessonGate(page, 'Advanced drill first card');

  const raise = actions.getByRole('button', { name: 'Raise' });
  await raise.press('Enter');
  await expect(raise).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toBeVisible();

  expectOnlyOrigin(origins, 'http://localhost:4173', 'drills without lessons journey');
});

// TASK-3.10 (REQ-014.1): Focus drill opens on a fresh install with no lesson gate, and Late + Level 1 deals a card.
const LATE_LEVEL_1_LINE = /^(You're first to act|Folded to you)\. You're on the (CO|BTN)\.$/;

test('a fresh install opens Focus drill from Home with no lesson prompt, and a Late + Level 1 card can be answered', async ({
  page,
}) => {
  const origins = recordRequestOrigins(page);
  await page.goto('/');
  await expect(homeHeading(page)).toBeVisible();
  const learnLink = activities(page).getByRole('link', { name: 'Learn', exact: true });
  const learnItem = activities(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: 'Learn', exact: true }) });
  await expect(learnItem.getByText('Start here', { exact: true })).toBeVisible();
  await expect(learnLink).toHaveAccessibleDescription('Start here');

  await activities(page).getByRole('link', { name: 'Focus drill', exact: true }).click();
  await expect(page).toHaveURL(/#\/focus$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Focus drill' })).toBeVisible();
  await expectNoLessonGate(page, 'Focus drill chooser');

  const radios = ['Any', 'Early', 'Middle', 'Late', 'Blinds', 'Any unlocked level', 'Level 1'];
  for (const name of radios) {
    await expect(page.getByRole('radio', { name, exact: true }), name).toBeEnabled();
  }
  const start = page.getByRole('button', { name: 'Start', exact: true });
  await expect(start).toBeEnabled();

  await page.getByRole('radio', { name: 'Late', exact: true }).check();
  await page.getByRole('radio', { name: 'Level 1', exact: true }).check();
  await expect(start).toBeEnabled();
  await expectNoLessonGate(page, 'Focus drill chooser, Late + Level 1');

  await start.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Focus drill' })).toBeVisible();
  await expect(page.locator('fieldset')).toHaveCount(0);
  await expect(page.locator('.deck-progress')).toHaveText('0 / 20');
  await expect(holeCards(page)).toHaveCount(2);
  await expect(page.locator('[data-part="your-seat"]')).toHaveText(/^(CO|BTN) \(Late\)$/);
  await expect(page.locator('[data-part="action-line"]')).toHaveText(LATE_LEVEL_1_LINE);
  await expect(page.locator('[data-action]:not([data-action="fold"])')).toHaveCount(0);
  const actions = page.getByRole('group', { name: 'Your action' });
  await expectAllEnabled(actions.getByRole('button'), 3);
  await expectNoLessonGate(page, 'Focus drill first card');

  const raise = actions.getByRole('button', { name: 'Raise' });
  await raise.press('Enter');
  await expect(raise).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toBeVisible();

  expectOnlyOrigin(origins, 'http://localhost:4173', 'Focus drill without lessons journey');
});
