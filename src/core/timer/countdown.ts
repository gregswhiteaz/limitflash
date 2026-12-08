import type { AnswerTimer } from '../settings/settings';

const TIMER_MS: Readonly<Record<AnswerTimer, number | null>> = {
  off: null,
  '3s': 3000,
  '5s': 5000,
  '10s': 10000,
};

/** The answer timer's length in milliseconds; null when Off. */
export function timerMs(timer: AnswerTimer): number | null {
  return TIMER_MS[timer];
}

/** Whole seconds left of `totalMs` after `elapsedMs`, rounded up (REQ-034.1); 0 at or after the deadline. */
export function secondsLeft(totalMs: number, elapsedMs: number): number {
  return Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));
}

/** Milliseconds until `secondsLeft` next changes (the deadline for the last second); 0 at or after the deadline. */
export function msToNextChange(totalMs: number, elapsedMs: number): number {
  const remaining = totalMs - elapsedMs;
  return remaining <= 0 ? 0 : ((remaining - 1) % 1000) + 1;
}
