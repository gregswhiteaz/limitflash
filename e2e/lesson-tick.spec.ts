import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { APP_URL } from './support/offline';

// TASK-3.3 (REQ-012.4): finishing lesson 1's 5 practice cards ticks it on Learn, and the tick survives a real
// browser restart on the same profile.

const lessonItem = (page: Page) =>
  page.getByRole('listitem').filter({ has: page.getByRole('button', { name: '1 Hand tiers' }) });

async function openLearn(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Learn' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
}

test("finishing lesson 1's practice ticks it on Learn and the tick survives a restart", async ({
  browser,
  playwright,
}, testInfo) => {
  const browserType = playwright[browser.browserType().name() as 'chromium' | 'webkit'];
  const dir = await mkdtemp(join(tmpdir(), 'limitflash-tick-'));
  const contexts: BrowserContext[] = [];

  const launch = async (): Promise<{ context: BrowserContext; page: Page }> => {
    const context = await browserType.launchPersistentContext(dir, {
      viewport: testInfo.project.use.viewport ?? null,
      serviceWorkers: 'block',
    });
    contexts.push(context);
    const page = context.pages()[0] ?? (await context.newPage());
    await page.goto(APP_URL);
    await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
    return { context, page };
  };

  try {
    const first = await launch();
    const page = first.page;
    await openLearn(page);
    await expect(lessonItem(page).getByText('Completed', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: '1 Hand tiers' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Hand tiers' })).toBeVisible();
    const next = page.getByRole('button', { name: 'Next' });
    const position = page.getByText(/^\d+ \/ \d+$/);
    while ((await next.count()) > 0) {
      const before = await position.textContent();
      await next.click();
      await expect(position).not.toHaveText(before ?? '');
    }
    await page.getByRole('button', { name: 'Start practice' }).click();
    for (let card = 1; card <= 5; card++) {
      await expect(page.getByText(`${card} / 5`)).toBeVisible();
      await page.getByRole('button', { name: 'Premium' }).press('Enter');
      await page.getByRole('button', { name: 'Continue' }).click();
    }

    await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
    await expect(
      page.getByRole('status').filter({ hasText: 'Hand tiers completed' }),
    ).toBeVisible();
    await expect(lessonItem(page).getByText('Completed', { exact: true })).toBeVisible();
    await first.context.close();

    const second = await launch();
    await openLearn(second.page);
    await expect(lessonItem(second.page).getByText('Completed', { exact: true })).toBeVisible();
    await expect(second.page.getByText('Hand tiers completed')).toHaveCount(0);
    await second.context.close();
  } finally {
    for (const context of contexts) await context.close();
    await rm(dir, { recursive: true, force: true });
  }
});
