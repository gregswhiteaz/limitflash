import { useEffect, useRef, useState } from 'react';
import { msToNextChange, secondsLeft } from '../core/timer/countdown';

const NOT_FIRED = Symbol('not fired');

/** The time source of a card's countdown and answer time; tests pass a fake one (TASK-10.4 A-6). */
export interface Clock {
  /** Monotonic milliseconds. */
  now(): number;
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number): void;
  /** True while the page is hidden; absent means always visible (TASK-10.5). */
  hidden?(): boolean;
  /** Calls fn on every page visibility change; returns the unsubscribe. Absent means never. */
  onVisibilityChange?(fn: () => void): () => void;
}

export const BROWSER_CLOCK: Clock = {
  now: () => performance.now(),
  setTimeout: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeout: (id) => window.clearTimeout(id),
  hidden: () => document.visibilityState === 'hidden',
  onVisibilityChange: (fn) => {
    document.addEventListener('visibilitychange', fn);
    return () => document.removeEventListener('visibilitychange', fn);
  },
};

/**
 * Whole seconds left on the shown card, or null when `totalMs` is null or `stopped`. Restarts from `startedAt()`
 * (read after the card's own start effect) whenever `card` changes. Calls `onZero` (its latest value) once per card
 * when the deadline passes while not stopped. Clears its timer on stop, card change and unmount. Each tick
 * recomputes from the clock and waits for the next whole-second change, so it never drifts (D-4). While `paused`
 * no timer runs and the last shown value stays; on resume it restarts from `startedAt()` (TASK-10.5 D-2).
 */
export function useCountdown(o: {
  readonly totalMs: number | null;
  readonly card: unknown;
  readonly startedAt: () => number;
  readonly stopped: boolean;
  readonly paused?: boolean;
  readonly onZero: () => void;
  readonly clock: Clock;
}): number | null {
  const { totalMs, card, startedAt, stopped, paused = false, onZero, clock } = o;
  const [shown, setShown] = useState<{ readonly card: unknown; readonly left: number } | null>(
    null,
  );
  const latestOnZero = useRef(onZero);
  const latestStartedAt = useRef(startedAt);
  const firedFor = useRef<unknown>(NOT_FIRED);
  useEffect(() => {
    latestOnZero.current = onZero;
    latestStartedAt.current = startedAt;
  });

  useEffect(() => {
    if (totalMs === null || stopped || paused) return;
    const start = latestStartedAt.current();
    let id: number | undefined;
    const schedule = (): void => {
      id = clock.setTimeout(tick, msToNextChange(totalMs, clock.now() - start));
    };
    const tick = (): void => {
      const left = secondsLeft(totalMs, clock.now() - start);
      setShown({ card, left });
      if (left > 0) {
        schedule();
      } else if (firedFor.current !== card) {
        firedFor.current = card;
        latestOnZero.current();
      }
    };
    schedule();
    return () => {
      if (id !== undefined) clock.clearTimeout(id);
    };
  }, [totalMs, card, stopped, paused, clock]);

  if (totalMs === null || stopped) return null;
  return shown !== null && shown.card === card ? shown.left : secondsLeft(totalMs, 0);
}
