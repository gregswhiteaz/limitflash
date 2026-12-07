import { expect, test, type Page } from '@playwright/test';
import { APP_URL } from './support/offline';

// TASK-3.8 (REQ-012.3, REQ-012.4, REQ-014.2, AC#5): lesson 7's blind-defence practice on a fresh profile with only
// level 1 unlocked records its answers under lesson-7 and ticks it.

interface StoredAnswer {
  mode: string;
  lessonId: string | null;
  deckId: string | null;
  hand: string;
  spot: { seat: string; situation: string } | null;
}

/** Every answers record and every schedules key in the app's database. */
const stored = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ answers: StoredAnswer[]; scheduleKeys: string[] }>((resolve, reject) => {
        const open = indexedDB.open('limitflash');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const t = db.transaction(['answers', 'schedules'], 'readonly');
          const answers = t.objectStore('answers').getAll();
          const keys = t.objectStore('schedules').getAllKeys();
          t.oncomplete = () => {
            db.close();
            resolve({
              answers: answers.result as StoredAnswer[],
              scheduleKeys: keys.result.map(String),
            });
          };
          t.onabort = () => reject(t.error);
        };
      }),
  );

test("on a fresh profile with only level 1 unlocked finishing lesson 7's practice records its answers under lesson-7 and ticks it on Learn", async ({
  page,
}) => {
  await page.goto(APP_URL);
  await page.getByRole('link', { name: 'Learn' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await page.getByRole('button', { name: '7 Playing the blinds' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Playing the blinds' })).toBeVisible();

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
    await expect(page.locator('[data-part="action-line"]')).toHaveText(
      /raises\. You're on the (SB|BB)\.$/,
    );
    await answers.first().press('Enter');
    await page.getByRole('button', { name: 'Continue' }).click();
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await expect(
    page.getByRole('status').filter({ hasText: 'Playing the blinds completed' }),
  ).toBeVisible();
  const item = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: '7 Playing the blinds' }) });
  await expect(item.getByText('Completed', { exact: true })).toBeVisible();

  const { answers: records, scheduleKeys } = await stored(page);
  expect(records).toHaveLength(5);
  for (const r of records) {
    expect(r.mode).toBe('lesson');
    expect(r.lessonId).toBe('lesson-7');
    expect(r.deckId).toBeNull();
    expect(['SB', 'BB']).toContain(r.spot?.seat);
    expect(['blind-defence-early', 'blind-defence']).toContain(r.spot?.situation);
    expect(scheduleKeys).toContain(`adv:${r.spot?.seat}:${r.spot?.situation}:${r.hand}`);
  }
});
