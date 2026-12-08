import { expect, test, type Page } from '@playwright/test';
import { readStoredAnswers, readStoredSettings } from './support/seed-answers';

// TASK-10.5 AC#1 (REQ-034.3): a 5 s card hidden for 10 s at 1.2 s resumes with 3.8 s left and times out 3.8 s
// ± 0.2 s after it is shown again, on the page clock.

/** Emulates the page being hidden or shown (D-3): own properties shadow the Document getters, then the event. */
async function setHidden(page: Page, hidden: boolean): Promise<void> {
  await page.evaluate((h) => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => (h ? 'hidden' : 'visible'),
    });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

test('a card hidden for 10 s at 1.2 s of 5 s resumes with 3.8 s and times out 3.6 to 4.0 s after show', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
  await page.getByRole('radio', { name: '5 s', exact: true }).check();
  await expect.poll(() => readStoredSettings(page)).toEqual({ deckSize: 20, timer: '5s' });
  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();

  await page.clock.pauseAt(Date.now() + 10_000);
  await page.getByRole('link', { name: 'Basic drill' }).click();
  const timer = page.getByRole('timer');
  await expect(timer).toHaveText('5 s left');

  await page.clock.runFor(1200);
  await setHidden(page, true);
  await page.clock.runFor(10_000);
  await expect(page.getByRole('status')).toHaveCount(0);

  await setHidden(page, false);
  await expect(timer).toHaveText('4 s left');
  await page.clock.runFor(3600);
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Premium', exact: true })).toBeVisible();

  await page.clock.runFor(400);
  await expect(page.getByRole('status')).toHaveText('Wrong');
  const feedback = page.getByRole('region', { name: 'Feedback' });
  await expect(feedback.locator('dd').first()).toHaveText("Time's up");
  const answers = await readStoredAnswers(page);
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({ answer: 'Time-out', timedOut: true });
});
