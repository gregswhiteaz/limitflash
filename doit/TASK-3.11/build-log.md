## BUILD — TASK-3.11

- Tests-only story; no product code changed (`git diff -- src README.md` empty apart from the new test file).
- Added `src/ui/lesson-untimed.acceptance.test.tsx` (SPEC-01, SPEC-02): Learn (seed 7) under `StoredSettingsProvider` with timer `3s`, fake timers incl. `performance`, keyboard-style clicks (detail 0). 2/2 pass.
- Added `e2e/lesson-untimed.spec.ts` (SPEC-03): page clock, 3 s picked in Settings, lesson 5 card held 5 s with no timer/status, answered with Enter; 5 records `mode: lesson`, `lessonId: lesson-5`, `timedOut: false`; Back to Home → Basic drill shows "3 s left".
- Mutation self-check: temporarily made `useLessonRun` call `useCountdown({ totalMs: 3000, clock: BROWSER_CLOCK, ... })` and rendered `<span role="timer">` in both practice views. Result: SPEC-01 and SPEC-02 both FAIL (`expected 1 to be +0` on the countdown count). Reverted by restoring the HEAD copy of `src/ui/LessonPractice.tsx`; `git diff --quiet` on it confirmed clean.
- `npm run format` — ok. `npm test` — 200 files, 880 tests passed; coverage all files 98.96% stmts / 99.61% lines. `npm run lint` — 0 warnings. `npm run typecheck` — ok. `npm run build` — ok.
- `npx playwright test e2e/lesson-untimed.spec.ts --project=chromium-375x667 --project=webkit-375x667` — 2 passed (~1 s each).
