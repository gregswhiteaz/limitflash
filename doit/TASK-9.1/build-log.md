# Build log — TASK-9.1

## BUILD
- Added the pure module `src/core/mastery/mastery.ts` (countedAnswers → category filter → last 50 → accuracyOf) and its unit tests.
- Added `src/ui/Progress.tsx` (Q-1 table, Q-2 levels list, Q-3 notices under the h1), the `progress` route, CSS, README paragraph.
- Added `e2e/support/seed-answers.ts` and the appended sweep state "Progress with seeded history" (seeds AC#5 history, BB limpers as time-outs, reloads, presses Enter on "Progress").
- Re-pins made one at a time with Edit, each appending Progress only (§10 list). No assertion removed.
- Commands:
  - `npx vitest run src/core/mastery` — 6 passed.
  - `npx vitest run src/ui/Progress.acceptance.test.tsx` — 8 passed.
  - `npm run format`, `npm run typecheck`, `npm run lint` — clean, 0 warnings.
  - `npm test` — 141 files, 639 tests passed; coverage all files 99.13% stmts / 99.74% lines; wall time ~15.0 s.
  - `npx playwright test` — 402 passed, 22 skipped (probe self-tests outside 375x667), 0 failed; wall time ~57.9 s.
