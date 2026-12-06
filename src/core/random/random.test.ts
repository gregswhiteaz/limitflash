import { expect, it } from 'vitest';
import { HAND_CLASSES } from '../chart/hand-class';
import { createRandom } from './random';

const draw = (seed: number, count: number): number[] => {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => random.nextUint32());
};

it('the same seed gives the same 100 values and a different seed gives a different sequence', () => {
  const first = draw(1, 100);
  const again = draw(1, 100);
  expect(again).toEqual(first);
  expect(first).toHaveLength(100);
  for (const value of first) {
    expect(Number.isInteger(value)).toBe(true);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(4294967295);
  }
  expect(draw(2, 100)).not.toEqual(first);
});

it('10,000 picks from the 169 hand classes are all members and pick every hand class at least once', () => {
  const before = [...HAND_CLASSES];
  const members = new Set(HAND_CLASSES);
  const random = createRandom(1);
  const picked = new Set<string>();
  for (let i = 0; i < 10_000; i++) {
    const hand = random.pick(HAND_CLASSES);
    expect(members.has(hand)).toBe(true);
    picked.add(hand);
  }
  expect(picked.size).toBe(169);
  expect(HAND_CLASSES).toEqual(before);
  expect(HAND_CLASSES).toHaveLength(169);
});
