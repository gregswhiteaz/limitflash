# Changes — TASK-10.4

- `src/core/timer/countdown.ts` (new): pure `timerMs`, `secondsLeft`, `msToNextChange` (D-4).
- `src/core/timer/countdown.test.ts` (new): unit test SPEC-02.
- `src/ui/countdown.ts` (new): `Clock`, `BROWSER_CLOCK`, `useCountdown` (deadline-based, one `setTimeout` per whole-second change, `onZero` once per card, timer cleared on stop, card change and unmount).
- `src/ui/deck-run.ts`: reads the timer at deck start (A-1); new `onTimeOut` and `clock` options; `shownAt`/`elapsed()` read the clock; returns `secondsLeft`; synchronous `taken` guard plus `locked` state (D-5), reset in `next()`.
- `src/ui/deck-view.tsx`: `DeckProgress` takes optional `secondsLeft` and renders `<span class="countdown" role="timer">N s left</span>` inside the progress line.
- `src/ui/BasicDrill.tsx`: `clock` test-hook prop passed down; the deck answers `TIME_OUT_ANSWER` with an `answer: null` record on time-out; `secondsLeft` passed to `DeckProgress`.
- `src/ui/AdvancedDrill.tsx`: same for `AdvancedDeck` (Advanced and Focus) via `AdvancedDrill`/`AdvancedDecks`; grades a time-out with `TIME_OUT_GRADE` (fixes the `gradeAdvanced` RangeError at the feedback) and calls `onAnswered` with it (A-3).
- `src/ui/app.css`: `.countdown { float: right; font-variant-numeric: tabular-nums; }`, no motion.
- `src/ui/answer-timer.acceptance.test.tsx` (new): SPEC-01, 03, 05, 06, 07, 08, 10, 11.
- `src/ui/answer-timer.test.tsx` (new): SPEC-09 and SPEC-15.
- `e2e/answer-timer.spec.ts` (new): SPEC-04 journey (Playwright clock).
- `e2e/layout-sweep.spec.ts`: 3 additive `SWEEP_STATES` entries (SPEC-12); no existing line changed.
- `README.md`: Settings paragraph describes the countdown; time-out paragraph no longer defers to TASK-10.4 (SPEC-14).

No new dependencies.
