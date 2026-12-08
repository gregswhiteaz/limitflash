# Build log — TASK-10.4

## BUILD
- Probed Playwright clock control first (`clock.install` + `pauseAt` + `runFor`, React render and IndexedDB writes) in Chromium and WebKit: 2/2 passed; probe deleted.
- Added `src/core/timer/countdown.ts` and the `useCountdown` hook; wired `useDeckRun` (timer read at deck start, `taken` ref + `locked` state, `secondsLeft`), `BasicDeck` and `AdvancedDeck` (time-out builds an `answer: null` record through `run.answer(TIME_OUT_ANSWER, …)`; Advanced grades it with `TIME_OUT_GRADE`), `DeckProgress` countdown span and CSS.
- Deviation in the hook's interface: `useCountdown` takes `startedAt: () => number` (reads `shownAt` after the per-card effect sets it) instead of a number, since the per-card start is set in an effect after render.
- Spec mismatch, flagged: SPEC-10 says the deck progress reads "1 / 10" after a time-out, but a time-out is Wrong and the existing `addRetry` adds a retry card (spec §7 says so), so it reads "1 / 11". The test asserts "1 / 11" with a comment; app behaviour unchanged.
- Mutation checks: reverting the `TIME_OUT_GRADE` fix fails 3 acceptance tests; removing the `taken` guard fails the race test (no-store case added so it can fail).
- Fit at 375×667 (macOS fonts, Chromium and WebKit identical): countdown card bottom 595 px; Basic timed out 605 px; Advanced timed out 602 px. The countdown sits on the progress line (same top, 18 px height), and the sweep asserts 0 px added. Worst case with +31 px CI fonts is about 636 px, under 659.
- Commands:
  - `npm test`: 197 files, 874 tests passed; coverage thresholds pass (all files 98.88% statements).
  - `npm run lint`: 0 problems; `npm run typecheck`: clean; `npm run format`: applied; `npm run build`: ok.
  - `npx playwright test e2e/answer-timer.spec.ts e2e/privacy.spec.ts` (chromium/webkit 375×667): 6 passed.
  - `npx playwright test e2e/layout-sweep.spec.ts -g "countdown|timed out"`: 18 passed (6 projects).
  - `npx playwright test e2e/layout-sweep.spec.ts -g "drill|countdown|timed out|motion"`: 200 passed, 16 skipped (probe-only projects).
  - `npx playwright test e2e/layout-sweep.spec.ts e2e/smoke.spec.ts` (all projects): 560 passed, 64 skipped.
