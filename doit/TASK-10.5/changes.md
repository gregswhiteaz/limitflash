# Changes — TASK-10.5

- `src/ui/countdown.ts`: `Clock` gets optional `hidden()` and `onVisibilityChange()`; `BROWSER_CLOCK` implements them over `document` (`visibilityState`, `visibilitychange`); `useCountdown` gets `paused` (no timer while paused, last value kept).
- `src/ui/deck-run.ts`: with the timer on, tracks the shown card's hidden time (`pausedMs`, `hiddenSince`, `hidden` state), subscribes to visibility changes, passes `paused` and the shifted `startedAt` to `useCountdown`; `elapsed()` leaves out hidden time (Q-1).
- `src/ui/answer-timer-hidden.acceptance.test.tsx` (new): SPEC-01 to SPEC-04 acceptance tests.
- `src/ui/answer-timer-hidden.test.tsx` (new): SPEC-05 to SPEC-07 unit tests, plus (fix r1) a test that card 1's hidden time does not carry over to card 2.
- `e2e/answer-timer-hidden.spec.ts` (new): SPEC-08 e2e journey (emulated visibility + page clock, Chromium and WebKit).
- `README.md`: answer-timer paragraph says the countdown pauses while the app is hidden; answer-time sentence notes hidden time is left out with the timer on.

No new dependencies.
