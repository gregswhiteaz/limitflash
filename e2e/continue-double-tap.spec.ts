import { expect, test } from '@playwright/test';
import { formatCard } from '../src/core/cards/cards';
import { buildBasicDeck } from '../src/core/deck/deck';
import { clockSeed } from '../src/core/random/random';

// TASK-6.11: a quick double-click on Continue never answers the next card (500 ms guard on its answers).

const FIXED_TIME_MS = Date.UTC(2026, 0, 1);
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

test('a double-click on Continue deals the next card without answering it and a later tap answers it', async ({
  page,
}) => {
  const [deal1, deal2] = buildBasicDeck({
    size: 20,
    schedules: new Map(),
    now: FIXED_TIME_MS,
    seed: clockSeed(FIXED_TIME_MS),
  })
    .slice(0, 2)
    .map((card) => card.cards.map(formatCard));
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  const shownCodes = () =>
    holeCards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-card') ?? ''));

  await page.clock.setFixedTime(FIXED_TIME_MS);
  await page.goto('/');
  await page.getByRole('link', { name: 'Basic drill' }).click();
  await expect(page.getByRole('button', { name: 'Premium', exact: true })).toBeVisible();
  expect(await shownCodes()).toEqual(deal1);

  await page.getByRole('button', { name: 'Premium', exact: true }).click();
  await expect(page.getByRole('status')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).dblclick();

  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('button')).toHaveText(['End deck', ...TIER_TEXTS]);
  expect(await shownCodes()).toEqual(deal2);

  await page.getByRole('button', { name: 'Strong', exact: true }).click();
  await expect(page.getByRole('status')).toBeVisible();
  const feedback = page.getByRole('region', { name: 'Feedback' });
  await expect(feedback).toContainText('Your pick');
  await expect(feedback).toContainText('Strong');
  expect(await shownCodes()).toEqual(deal2);
  await expect(page.getByRole('button')).toHaveText(['End deck', 'Continue']);
});
