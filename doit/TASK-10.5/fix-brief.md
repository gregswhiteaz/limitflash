# Fix brief — TASK-10.5 (review r1, strengthen only)

1. **Add one test** in `src/ui/answer-timer-hidden.test.tsx` (unlocked for this): with the timer on, hide and show the page during card 1 (e.g. 5 s timer, hidden 2 s), answer card 1, Continue, then assert card 2 gets its full time (shows "5 s left", times out exactly 5 s after it appears, and its answerMs/time-out reflects only card 2's visible time). Confirm the test fails if the `pausedMs`/`hiddenSince` reset in deck-run's per-card effect is removed, then restore. Record the mutation result in build-log.md.

Do not change product code unless the new test exposes a real bug. Do not edit any other test. Run the unit suite, lint, typecheck, format.
