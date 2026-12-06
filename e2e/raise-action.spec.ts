import { expect, test } from '@playwright/test';
import { createElement } from 'react';
import { dealAdvancedCard } from '../src/core/deal/advanced-card';
import { createRandom } from '../src/core/random/random';
import { AdvancedCardView } from '../src/ui/AdvancedDrill';
import { screenFixtureHtml } from './support/home-fixture';

const card = dealAdvancedCard(createRandom(36), [{ seat: 'CO', situation: 'raise-and-calls' }]);

test('a dealt CO raise-and-calls card shows Raise and Call markers, the matching line, and the CO and BTN boxes at their rendered positions', async ({
  page,
}) => {
  const raiser = card.prior.find((a) => a.kind === 'raise')?.seat;
  const callers = card.prior.filter((a) => a.kind === 'call').map((a) => a.seat);
  expect(raiser).toBeDefined();
  expect(callers.length === 1 || callers.length === 2).toBe(true);

  await page.setContent(screenFixtureHtml(createElement(AdvancedCardView, { card })));

  const raise = page.locator(`li[data-seat="${raiser}"] [data-action="raise"]`);
  await expect(raise).toBeVisible();
  await expect(raise).toHaveText('Raise');
  for (const seat of callers) {
    const call = page.locator(`li[data-seat="${seat}"] [data-action="call"]`);
    await expect(call).toBeVisible();
    await expect(call).toHaveText('Call');
  }
  const line = page.locator('[data-part="action-line"]');
  await expect(line).toBeVisible();
  await expect(line).toHaveText(
    [`${raiser} raises`, ...callers.map((seat) => `${seat} calls`)].join(', ') +
      ". You're on the CO.",
  );

  const table = await page.locator('.table-diagram').boundingBox();
  expect(table).not.toBeNull();
  const centre = async (seat: string) => {
    const box = await page.locator(`li[data-seat="${seat}"]`).boundingBox();
    expect(box, seat).not.toBeNull();
    if (table === null || box === null) throw new Error(`no box for ${seat}`);
    return {
      left: ((box.x + box.width / 2 - table.x) / table.width) * 100,
      top: ((box.y + box.height / 2 - table.y) / table.height) * 100,
    };
  };
  const co = await centre('CO');
  expect(Math.abs(co.left - 50)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(co.top - 90)).toBeLessThanOrEqual(0.5);
  const btn = await centre('BTN');
  expect(Math.abs(btn.left - 25.6)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(btn.top - 80.6)).toBeLessThanOrEqual(0.5);
});
