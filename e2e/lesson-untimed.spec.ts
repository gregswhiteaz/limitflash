import { expect, test } from '@playwright/test';
import { readStoredAnswers, readStoredSettings } from './support/seed-answers';

// TASK-3.11 AC#2, AC#4 (REQ-034.4): with a 3 s timer a lesson 5 practice card left 5 s on the page clock is not
// timed out and can still be answered; a Basic drill started after the lesson still counts down.

test('with a 3 s timer a lesson 5 card left 5 s is still answerable and the next Basic drill counts down', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
  await page.getByRole('radio', { name: '3 s', exact: true }).check();
  await expect.poll(() => readStoredSettings(page)).toEqual({ deckSize: 20, timer: '3s' });
  await page.getByRole('link', { name: 'Back to Home' }).click();

  await page.getByRole('link', { name: 'Learn' }).click();
  await page.getByRole('button', { name: '5 Facing a raise' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Facing a raise' })).toBeVisible();
  const next = page.getByRole('button', { name: 'Next' });
  const position = page.getByText(/^\d+ \/ \d+$/);
  while ((await next.count()) > 0) {
    const before = await position.textContent();
    await next.click();
    await expect(position).not.toHaveText(before ?? '');
  }

  // Time stands still from here, so the card is left exactly 5 s.
  await page.clock.pauseAt(Date.now() + 10_000);
  await page.getByRole('button', { name: 'Start practice' }).click();
  await expect(page.getByText('1 / 5', { exact: true })).toBeVisible();
  const answers = page.getByRole('group', { name: 'Your action' }).getByRole('button');
  await expect(page.getByRole('timer')).toHaveCount(0);

  await page.clock.runFor(5000);
  await expect(page.getByRole('timer')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(answers.first()).toBeVisible();
  await answers.first().press('Enter');
  await expect(page.locator('.feedback-grade[role="status"]')).toBeVisible();

  await page.clock.resume();
  for (let card = 1; card <= 5; card++) {
    await expect(page.getByText(`${card} / 5`, { exact: true })).toBeVisible();
    if (card > 1) await answers.first().press('Enter');
    await expect(page.getByRole('timer')).toHaveCount(0);
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await expect(
    page.getByRole('status').filter({ hasText: 'Facing a raise completed' }),
  ).toBeVisible();
  await expect.poll(async () => (await readStoredAnswers(page)).length).toBe(5);
  const records = await readStoredAnswers(page);
  for (const r of records)
    expect(r).toMatchObject({ mode: 'lesson', lessonId: 'lesson-5', timedOut: false });

  await page.getByRole('link', { name: 'Back to Home' }).click();
  // Freeze the page clock so the first whole-second tick can't race the countdown assertion on a slow runner.
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await page.getByRole('link', { name: 'Basic drill' }).click();
  await expect(page.getByRole('timer')).toHaveText('3 s left');
});
