import { expect, it } from 'vitest';
import { createRandom } from '../random/random';
import { seatGroupOf } from '../seat/seat-group';
import { DEFAULT_FOCUS_FILTER, dealFocusCard } from './focus-filter';

// TASK-10.1 AC#2–AC#4: a Focus choice deals only its seat group's spots at the chosen unlocked levels.

const DEALS = 10_000;

it('Early with Any unlocked level and levels 1 to 3 deals only UTG and UTG+1 unopened, limpers or raise, each of the four spots and never UTG raise', () => {
  const random = createRandom(101);
  const seen = new Set<string>();
  for (let i = 0; i < DEALS; i++) {
    const { spot } = dealFocusCard(random, [1, 2, 3], { group: 'early', level: 'any' });
    expect(['UTG', 'UTG+1'], `card ${i}`).toContain(spot.seat);
    expect(['unopened', 'limpers', 'raise'], `card ${i}`).toContain(spot.situation);
    seen.add(`${spot.seat} ${spot.situation}`);
  }
  expect([...seen].sort()).toEqual(
    ['UTG unopened', 'UTG+1 unopened', 'UTG+1 limpers', 'UTG+1 raise'].sort(),
  );
}, 30_000);

it('Blinds with Any unlocked level and only level 1 deals only the SB unopened spot', () => {
  const random = createRandom(102);
  for (let i = 0; i < DEALS; i++) {
    const { spot } = dealFocusCard(random, [1], { group: 'blinds', level: 'any' });
    expect(spot, `card ${i}`).toEqual({ seat: 'SB', situation: 'unopened' });
  }
}, 30_000);

it('Any group with Any unlocked level and levels 1 and 2 deals only unopened or limpers spots and every seat group', () => {
  const random = createRandom(103);
  const groups = new Set<string>();
  for (let i = 0; i < DEALS; i++) {
    const { spot } = dealFocusCard(random, [1, 2], DEFAULT_FOCUS_FILTER);
    expect(['unopened', 'limpers'], `card ${i}`).toContain(spot.situation);
    groups.add(seatGroupOf(spot.seat));
  }
  expect([...groups].sort()).toEqual(['blinds', 'early', 'late', 'middle']);
}, 30_000);
