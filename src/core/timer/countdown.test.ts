import { expect, it } from 'vitest';
import { msToNextChange, secondsLeft, timerMs } from './countdown';

it('countdown arithmetic rounds whole seconds up and schedules the next change', () => {
  expect([timerMs('off'), timerMs('3s'), timerMs('5s'), timerMs('10s')]).toEqual([
    null,
    3000,
    5000,
    10000,
  ]);

  const elapsed = [0, 1, 999, 1000, 1999, 2000, 2999, 3000, 4000];
  expect(elapsed.map((e) => secondsLeft(3000, e))).toEqual([3, 3, 3, 2, 2, 1, 1, 0, 0]);
  expect(secondsLeft(10000, 0)).toBe(10);
  expect(secondsLeft(5000, 4999.5)).toBe(1);

  expect(msToNextChange(3000, 0)).toBe(1000);
  expect(msToNextChange(3000, 1)).toBe(999);
  expect(msToNextChange(3000, 1000)).toBe(1000);
  expect(msToNextChange(3000, 2500)).toBe(500);
  expect(msToNextChange(3000, 2999)).toBe(1);
  expect(msToNextChange(3000, 3000)).toBe(0);
  expect(msToNextChange(3000, 4000)).toBe(0);
  // Each scheduled step lands exactly on the next change.
  for (const e of [0, 1, 999, 1000, 1500, 2999]) {
    const step = msToNextChange(3000, e);
    expect(secondsLeft(3000, e + step)).toBe(secondsLeft(3000, e) - 1);
    expect(secondsLeft(3000, e + step - 0.5)).toBe(secondsLeft(3000, e));
  }
});
