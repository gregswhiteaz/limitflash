import { expect, test } from '@playwright/test';
import { createElement } from 'react';
import { ACTION_FIXTURES } from '../src/ui/advanced-fixtures';
import { AdvancedCardView } from '../src/ui/AdvancedDrill';
import { screenFixtureHtml } from './support/home-fixture';

test('a CO limpers card shows limp and fold markers that match "MP limps, HJ limps. You\'re on the CO."', async ({
  page,
}) => {
  await page.setContent(
    screenFixtureHtml(createElement(AdvancedCardView, { card: ACTION_FIXTURES['CO limpers'] })),
  );
  const line = page.locator('[data-part="action-line"]');
  await expect(line).toBeVisible();
  await expect(line).toHaveText("MP limps, HJ limps. You're on the CO.");

  for (const seat of ['MP', 'HJ']) {
    const marker = page.locator(`li[data-seat="${seat}"] [data-action="limp"]`);
    await expect(marker).toBeVisible();
    await expect(marker).toHaveText('Limp');
  }
  for (const seat of ['UTG', 'UTG+1', 'LJ']) {
    const marker = page.locator(`li[data-seat="${seat}"] [data-action="fold"]`);
    await expect(marker).toBeVisible();
    await expect(marker).toHaveText('Fold');
  }
  await expect(page.locator('[data-action]')).toHaveCount(5);
});
