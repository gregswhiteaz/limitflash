import { expect, test } from '@playwright/test';
import { readStoredAnswers, readStoredSettings } from './support/seed-answers';

// TASK-10.4 AC#3, AC#1 (REQ-034.1, REQ-008.1): with a 3 s timer a Basic card counts down from when it is shown
// and times out at 3.0 s ± 0.2 s on the page clock; no answer is taken after.

test('a 3 s card times out between 2.8 s and 3.2 s and takes no answer after', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
  await page.getByRole('radio', { name: '3 s', exact: true }).check();
  await expect.poll(() => readStoredSettings(page)).toEqual({ deckSize: 20, timer: '3s' });
  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  // Time stands still from here, so the card is shown at a known instant.
  await page.clock.pauseAt(Date.now() + 10_000);
  await page.getByRole('link', { name: 'Basic drill' }).click();
  const timer = page.getByRole('timer');
  await expect(timer).toHaveText('3 s left');
  await expect(page.locator('.deck-progress')).toContainText('0 / 20');

  await page.clock.runFor(2800);
  await expect(timer).toHaveText('1 s left');
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Premium', exact: true })).toBeVisible();

  await page.clock.runFor(400);
  await expect(page.getByRole('status')).toHaveText('Wrong');
  const feedback = page.getByRole('region', { name: 'Feedback' });
  await expect(feedback.locator('dt').first()).toHaveText('Your pick');
  await expect(feedback.locator('dd').first()).toHaveText("Time's up");
  await expect(timer).toHaveCount(0);

  await page.keyboard.press('1');
  await page.clock.runFor(1000);
  await expect(feedback.locator('dd').first()).toHaveText("Time's up");
  await expect(page.getByRole('button', { name: 'Premium', exact: true })).toHaveCount(0);
  await expect(page.locator('[role="group"][aria-labelledby="basic-prompt"]')).toHaveCount(0);
  const answers = await readStoredAnswers(page);
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({
    answer: 'Time-out',
    timedOut: true,
    grade: 'wrong',
    major: false,
  });
});
