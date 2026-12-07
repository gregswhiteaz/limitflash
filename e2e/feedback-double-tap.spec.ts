import { expect, test } from '@playwright/test';
import { formatCard } from '../src/core/cards/cards';
import { buildBasicDeck } from '../src/core/deck/deck';
import { clockSeed } from '../src/core/random/random';

// TASK-6.10: a quick double tap on an answer never skips the feedback (500 ms tap guard in Feedback).

const FIXED_TIME_MS = Date.UTC(2026, 0, 1);
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

test('a double-click on a Basic answer keeps the feedback and Continue then deals exactly the next card', async ({
  page,
}) => {
  const [deal1, deal2, deal3] = buildBasicDeck({
    size: 20,
    schedules: new Map(),
    now: FIXED_TIME_MS,
    seed: clockSeed(FIXED_TIME_MS),
  })
    .slice(0, 3)
    .map((card) => card.cards.map(formatCard));
  expect(deal2).not.toEqual(deal3);
  const holeCards = page.locator('ul[aria-label="Hole cards"] [data-card]');
  const shownCodes = () =>
    holeCards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-card') ?? ''));

  await page.clock.setFixedTime(FIXED_TIME_MS);
  await page.goto('/');
  await page.getByRole('link', { name: 'Basic drill' }).click();
  await expect(page.getByRole('button', { name: 'Premium', exact: true })).toBeVisible();
  expect(await shownCodes()).toEqual(deal1);

  await page.getByRole('button', { name: 'Premium', exact: true }).dblclick();
  await expect(page.getByRole('status')).toBeVisible();
  expect(await shownCodes()).toEqual(deal1);
  await expect(page.getByRole('button')).toHaveText(['End deck', 'Continue']);

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('button')).toHaveText(['End deck', ...TIER_TEXTS]);
  expect(await shownCodes()).toEqual(deal2);
});
