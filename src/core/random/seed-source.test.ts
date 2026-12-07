import { expect, it } from 'vitest';
import { clockSeed, createSeedSource, isSeed, nextAppSeed } from './random';

const T = 1765000000000;

it('the seed source follows the clock and never repeats the previous seed', () => {
  const seen: number[] = [];
  const draw = (source: () => number): number => {
    const seed = source();
    seen.push(seed);
    return seed;
  };

  // Frozen clock: each draw is one past the previous one.
  const frozen = createSeedSource(() => T);
  expect([draw(frozen), draw(frozen), draw(frozen)]).toEqual([4063408640, 4063408641, 4063408642]);
  expect(clockSeed(T)).toBe(4063408640);

  // Clock moving forward: the seed follows the clock.
  let now = T;
  const forward = createSeedSource(() => now);
  expect(draw(forward)).toBe(clockSeed(T));
  now = T + 50;
  expect(draw(forward)).toBe(clockSeed(T + 50));

  // Clock moving back: the seed stays one past the last time used.
  now = T;
  const back = createSeedSource(() => now);
  expect(draw(back)).toBe(clockSeed(T));
  now = T - 1000;
  expect(draw(back)).toBe(clockSeed(T + 1));
  expect(draw(back)).toBe(clockSeed(T + 2));

  // Low 32 bits at their maximum: the next seed wraps to 0.
  const top = 2 ** 32 * 409 + 4294967295;
  const wrap = createSeedSource(() => top);
  expect([draw(wrap), draw(wrap)]).toEqual([4294967295, 0]);

  expect(seen.every(isSeed)).toBe(true);
  expect(typeof nextAppSeed).toBe('function');
  expect(isSeed(nextAppSeed())).toBe(true);
});
