import { useLayoutEffect, type RefObject } from 'react';
import { TAP_GUARD_MS } from './Feedback';

/**
 * While `armed`, sets `data-tap-guard` on the element for TAP_GUARD_MS after each commit in which `armed` or
 * `key` changed (and on mount). app.css makes real taps pass through while it is set.
 */
export function useTapGuard(
  ref: RefObject<HTMLElement | null>,
  armed: boolean,
  key?: unknown,
): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!armed || el === null) return;
    el.setAttribute('data-tap-guard', '');
    const timer = setTimeout(() => el.removeAttribute('data-tap-guard'), TAP_GUARD_MS);
    return () => {
      clearTimeout(timer);
      el.removeAttribute('data-tap-guard');
    };
  }, [ref, armed, key]);
}

/** A pointer click (detail >= 1) inside a guarded element. Keyboard activation (detail 0) never is. */
export function isGuardedTap(event: {
  readonly detail: number;
  readonly currentTarget: EventTarget;
}): boolean {
  return (
    event.detail > 0 &&
    event.currentTarget instanceof Element &&
    event.currentTarget.closest('[data-tap-guard]') !== null
  );
}
