import { expect, test } from '@playwright/test';
import { createElement } from 'react';
import type { Seat } from '../src/core/chart/chart';
import { ADVANCED_FIXTURES } from '../src/ui/advanced-fixtures';
import { AdvancedCardView } from '../src/ui/AdvancedDrill';
import { screenFixtureHtml } from './support/home-fixture';

const CASES: readonly (readonly [Seat, string])[] = [
  ['UTG+1', 'UTG+1 (Early)'],
  ['BB', 'BB (Blinds)'],
];

test('fixture UTG+1 unopened and BB limpers cards show the learner\'s seat as "UTG+1 (Early)" and "BB (Blinds)"', async ({
  page,
}) => {
  for (const [seat, label] of CASES) {
    await page.setContent(
      screenFixtureHtml(createElement(AdvancedCardView, { card: ADVANCED_FIXTURES[seat] })),
    );
    const yourSeat = page.locator('[data-part="your-seat"]');
    await expect(yourSeat).toHaveText(label);
    await expect(yourSeat).toBeVisible();
    const current = page.locator('li[aria-current="true"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute('data-seat', seat);
  }
});
