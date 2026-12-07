// The app's only random source (REQ-048.3): a seeded xoshiro128** stream, ported from TLH Trainer.
// Not suitable for security uses.

/** The largest seed: seeds are unsigned 32-bit integers. */
export const MAX_SEED = 0xffffffff;

/** One stream of reproducible random values. Not for security uses. */
export interface Random {
  /** Next unsigned 32-bit integer (0..4294967295). */
  nextUint32(): number;
  /** Integer in [0, n), every value exactly equally likely. n must be an integer 1..2^32, else RangeError. */
  int(n: number): number;
  /** items[int(items.length)]; RangeError('pick needs a non-empty list') for []. Does not mutate items. */
  pick<T>(items: readonly T[]): T;
}

/** True iff seed is an integer from 0 to MAX_SEED. */
export function isSeed(seed: unknown): seed is number {
  return typeof seed === 'number' && Number.isInteger(seed) && seed >= 0 && seed <= MAX_SEED;
}

/** The SplitMix32 (MurmurHash3) finaliser. */
function mix32(x: number): number {
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

/**
 * [floor(x * n / 2^32), x * n mod 2^32] for x in 0..2^32-1 and n in 1..2^32, exact: the product is
 * split into 16-bit halves of n so every intermediate stays below 2^53.
 */
function multiply32(x: number, n: number): [number, number] {
  const nLo = n % 65536;
  const nHi = (n - nLo) / 65536;
  const b = x * nHi;
  const bLo = b % 65536;
  const s = bLo * 65536 + x * nLo;
  const low = s % 4294967296;
  return [(b - bLo) / 65536 + (s - low) / 4294967296, low];
}

/** A new stream for seed: xoshiro128** with its state set from the first four SplitMix32(seed) outputs. */
export function createRandom(seed: number): Random {
  if (!isSeed(seed)) {
    throw new RangeError(`Seed must be an integer from 0 to ${MAX_SEED}, got ${String(seed)}`);
  }
  let splitState = seed | 0;
  const splitMix32 = (): number => {
    splitState = (splitState + 0x9e3779b9) | 0;
    return mix32(splitState);
  };
  let a = splitMix32();
  let b = splitMix32();
  let c = splitMix32();
  let d = splitMix32();

  const nextUint32 = (): number => {
    const x = Math.imul(b, 5);
    const result = Math.imul((x << 7) | (x >>> 25), 9) >>> 0;
    const t = b << 9;
    c ^= a;
    d ^= b;
    b ^= c;
    a ^= d;
    c ^= t;
    d = (d << 11) | (d >>> 21);
    return result;
  };

  // Lemire multiply-shift with rejection: exactly uniform for every integer n in 1..2^32.
  const int = (n: number): number => {
    if (!Number.isInteger(n) || n < 1 || n > 4294967296) {
      throw new RangeError(`int needs an integer n from 1 to 2^32, got ${String(n)}`);
    }
    let [high, low] = multiply32(nextUint32(), n);
    if (low < n) {
      // Reject the (2^32 mod n) low values that would make some results more likely.
      const threshold = (4294967296 - n) % n;
      while (low < threshold) {
        [high, low] = multiply32(nextUint32(), n);
      }
    }
    return high;
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) throw new RangeError('pick needs a non-empty list');
    return items[int(items.length)] as T;
  };

  return { nextUint32, int, pick };
}

/** The app's seed: nowMs >>> 0 (low 32 bits of the millisecond clock). Always a valid seed. */
export function clockSeed(nowMs: number = Date.now()): number {
  return nowMs >>> 0;
}

/** A seed source: clockSeed(t) with t = max(now(), last t + 1), so no seed equals the one before it. */
export function createSeedSource(now: () => number = () => Date.now()): () => number {
  let last: number | undefined;
  return () => {
    const t = last === undefined ? now() : Math.max(now(), last + 1);
    last = t;
    return clockSeed(t);
  };
}

/** The app's seed source, one per app load. */
export const nextAppSeed: () => number = createSeedSource();
