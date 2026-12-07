import { expect, test } from '@playwright/test';
import { formatCard } from '../src/core/cards/cards';
import { HAND_CLASSES } from '../src/core/chart/hand-class';
import { buildBasicDeck, type BasicDeckCard } from '../src/core/deck/deck';
import { addRetry, isWrong, playedCards, type DeckRetry } from '../src/core/deck/retry';
import { gradeBasic } from '../src/core/grade/grade';
import { clockSeed } from '../src/core/random/random';
import { scheduleAnswer, type CardSchedule } from '../src/core/schedule/schedule';
import { TIER_NAMES, TIERS } from '../src/core/tier/tier';
import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

// The route plays 20-card decks (TASK-7.15): deck 1 has seed clockSeed(FIXED_TIME_MS) and ends after its last card,
// its Wrong cards' retries included (TASK-7.3, TASK-7.5). Back to Home → Basic drill then opens deck 2 (seed
// clockSeed(FIXED_TIME_MS + 1)), built from the schedules of deck 1's non-retry answers; it gets retries too.
const FIXED_TIME_MS = Date.UTC(2026, 0, 1); // 1767225600000; clockSeed → 1994041344
const CARD_COUNT = 30;
const DECK_SIZE = 20;

/** `deck` in played order when its played card j is answered with TIERS[(first + j) % 5]; records the schedules
 *  of its non-retry answers in `schedules`. */
function playDeck(
  deck: readonly BasicDeckCard[],
  seed: number,
  first: number,
  schedules: Map<string, CardSchedule>,
): BasicDeckCard[] {
  let retries: readonly DeckRetry<BasicDeckCard>[] = [];
  for (let i = 0; i < deck.length + retries.length; i++) {
    const card = playedCards(deck, retries)[i] as BasicDeckCard;
    const graded = gradeBasic(card.hand, TIERS[(first + i) % TIERS.length] ?? 'premium');
    if (!retries.some((r) => r.index === i)) {
      schedules.set(card.key, scheduleAnswer(schedules.get(card.key), graded.grade, FIXED_TIME_MS));
    }
    retries = addRetry(deck, retries, i, isWrong(graded), seed);
  }
  return playedCards(deck, retries);
}

/** Both decks in played order. */
function expectedDecks(): { deck1: BasicDeckCard[]; deck2: BasicDeckCard[] } {
  const schedules = new Map<string, CardSchedule>();
  const seed1 = clockSeed(FIXED_TIME_MS);
  const deck1 = playDeck(
    buildBasicDeck({ size: DECK_SIZE, schedules, now: FIXED_TIME_MS, seed: seed1 }),
    seed1,
    0,
    schedules,
  );
  const seed2 = clockSeed(FIXED_TIME_MS + 1);
  const deck2 = playDeck(
    buildBasicDeck({ size: DECK_SIZE, schedules, now: FIXED_TIME_MS, seed: seed2 }),
    seed2,
    deck1.length,
    new Map(schedules),
  );
  return { deck1, deck2 };
}

function expectedCodes(): string[][] {
  const { deck1, deck2 } = expectedDecks();
  return [...deck1, ...deck2].slice(0, CARD_COUNT).map((card) => card.cards.map(formatCard));
}

/** Class of two shown card codes, higher rank first: 'TT', 'K6s', 'K7o'. */
function classOf([a = '', b = '']: readonly string[]): string {
  if (a.charAt(0) === b.charAt(0)) return a.charAt(0) + b.charAt(0);
  return a.charAt(0) + b.charAt(0) + (a.charAt(1) === b.charAt(1) ? 's' : 'o');
}

test("with a fixed seed the Basic drill deals exactly that seed's 30 cards from the 169 classes", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.clock.setFixedTime(FIXED_TIME_MS);
  const origins = recordRequestOrigins(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Basic drill' }).click();

  const deck1Played = expectedDecks().deck1.length;
  const observed: string[][] = [];
  for (let i = 0; i < CARD_COUNT; i++) {
    await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
    const codes = await page
      .locator('ul[aria-label="Hole cards"] [data-card]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-card') ?? ''));
    observed.push(codes);
    const tier = TIERS[i % TIERS.length] ?? 'premium';
    await page.getByRole('button', { name: TIER_NAMES[tier], exact: true }).press('Enter');
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).press('Enter');
    await expect(page.getByRole('status')).toHaveCount(0);
    if (i === deck1Played - 1) {
      await expect(page.getByRole('heading', { level: 1, name: 'Deck complete' })).toBeVisible();
      await page.getByRole('link', { name: 'Back to Home' }).click();
      await page.getByRole('link', { name: 'Basic drill' }).click();
    }
  }

  expect(observed).toEqual(expectedCodes());
  const classes = observed.map(classOf);
  for (const [i, hand] of classes.entries()) {
    expect(HAND_CLASSES, `card ${i}: ${hand}`).toContain(hand);
  }
  expect(classes.some((hand) => hand.length === 2)).toBe(true);
  expect(classes.some((hand) => hand.endsWith('s'))).toBe(true);
  expect(classes.some((hand) => hand.endsWith('o'))).toBe(true);
  expectOnlyOrigin(origins, 'http://localhost:4173', 'Basic drill seeded journey');
});
