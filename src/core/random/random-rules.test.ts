import { afterEach, expect, it, vi } from 'vitest';
import { clockSeed, createRandom, isSeed } from './random';

afterEach(() => {
  vi.useRealTimers();
});

const GOLDEN: [number, number[]][] = [
  [0, [3809008728, 1133695204, 53579671, 2891528803, 139681546]],
  [1, [2442144158, 3238099751, 3819917871, 2104621829, 2021136066]],
  [4294967295, [835879718, 1921286648, 2356205009, 1885780724, 980451116]],
];

it('the first five values for seeds 0, 1 and 4294967295 match the pinned vectors', () => {
  for (const [seed, expected] of GOLDEN) {
    const random = createRandom(seed);
    const values = Array.from({ length: 5 }, () => random.nextUint32());
    expect(values, `seed ${String(seed)}`).toEqual(expected);
  }
});

it('int(n) returns integers in [0, n) for n from 1 to 2^32', () => {
  const random = createRandom(7);
  for (const n of [1, 2, 3, 169, 2 ** 31 + 1, 2 ** 32]) {
    const seen = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const r = random.int(n);
      expect(Number.isInteger(r), `n=${String(n)}`).toBe(true);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThan(n);
      seen.add(r);
    }
    if (n === 1) expect([...seen]).toEqual([0]);
    if (n === 2) expect([...seen].sort((x, y) => x - y)).toEqual([0, 1]);
  }
});

it('int(169) over 169,000 draws is close to uniform and pick draws exactly one int', () => {
  const random = createRandom(1);
  const counts = new Array<number>(169).fill(0);
  for (let i = 0; i < 169_000; i++) {
    const r = random.int(169);
    counts[r] = (counts[r] ?? 0) + 1;
  }
  let chiSquare = 0;
  for (const count of counts) {
    expect(count).toBeGreaterThanOrEqual(850);
    expect(count).toBeLessThanOrEqual(1150);
    chiSquare += (count - 1000) ** 2 / 1000;
  }
  expect(chiSquare).toBeLessThan(230);

  const a = createRandom(5);
  const b = createRandom(5);
  const list = ['a', 'b', 'c', 'd', 'e'];
  for (let round = 0; round < 50; round++) {
    expect(a.pick(list)).toBe(list[b.int(5)]);
  }
});

it('invalid seeds, bounds and empty lists throw RangeError', () => {
  for (const seed of [-1, 1.5, NaN, Infinity, 4294967296, '1' as unknown as number]) {
    expect(() => createRandom(seed)).toThrow(RangeError);
    expect(() => createRandom(seed)).toThrow(/^Seed must be an integer from 0 to 4294967295, got /);
    expect(isSeed(seed)).toBe(false);
  }
  expect(isSeed(0)).toBe(true);
  expect(isSeed(4294967295)).toBe(true);

  const random = createRandom(1);
  for (const n of [0, -1, 1.5, NaN, Infinity, 2 ** 32 + 1]) {
    expect(() => random.int(n)).toThrow(RangeError);
    expect(() => random.int(n)).toThrow(/^int needs an integer n from 1 to 2\^32, got /);
  }
  expect(() => random.pick([])).toThrow(RangeError);
  expect(() => random.pick([])).toThrow('pick needs a non-empty list');
});

it('clockSeed maps clock milliseconds to a 32-bit seed', () => {
  expect(clockSeed(0)).toBe(0);
  expect(clockSeed(1765000000000)).toBe(4063408640);
  expect(clockSeed(2 ** 32 + 7)).toBe(7);

  vi.useFakeTimers();
  vi.setSystemTime(1765000000000);
  const seed = clockSeed();
  expect(seed).toBe(4063408640);
  expect(isSeed(seed)).toBe(true);
});

it('int(2 ** 31 + 1) on the rejection path matches TLH nextIntUnbiased for seed 1', () => {
  // Expected values from TLH Trainer limitholdem/src/engine/seeded-random.ts nextIntUnbiased, seed 1.
  const random = createRandom(1);
  const values = Array.from({ length: 5 }, () => random.int(2 ** 31 + 1));
  expect(values).toEqual([1221072079, 1052310914, 2111768064, 722541297, 1844471809]);
});
