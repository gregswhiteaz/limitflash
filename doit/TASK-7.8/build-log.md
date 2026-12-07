# Build log — TASK-7.8

## BUILD
- Core: `levelUnlocks` replays counted answers once and records each answer after which the newest level rose
  (with the `while` jump levels); `newestUnlockedLevel` = last entry's last level, else 1. `levelUnlockedText` per D-4.
- UI: `Feedback.notices`, `AdvancedFeedback.unlocked`, `DeckSummary.unlocked`; `AdvancedDeck` uses
  `useMemo(() => levelUnlocks(answers), [answers])`, finds the shown answer by identity (`run.answers.at(-1)`) and
  filters the summary by `deckId === run.record.id`. CSS per spec. README sentence.
- Tests: `src/core/level/level-unlocks.test.ts` (7, incl. 200 seeded histories against an independent reference of
  the rule), `src/ui/level-unlocked.acceptance.test.tsx` (5, SPEC-01..05), `src/ui/level-unlocked.test.tsx` (5,
  SPEC-07a–e), two appended sweep states (SPEC-08). The sweep diff has no removed lines.
- Commands:
  - `npx vitest run src/core/level` — 4 files, 20 tests passed.
  - `npx vitest run src/ui/level-unlocked.acceptance.test.tsx` — 5 passed. `src/ui/level-unlocked.test.tsx` — 5 passed.
  - `npx playwright test e2e/layout-sweep.spec.ts -g "level 6 unlocked|level 5 unlocked"` — 12 passed.
  - `npm run lint`, `npm run typecheck` — clean. `npm run format` run.
  - `npm test` — 135 files, 600 tests passed; wall 14.9 s.
  - `npm run e2e` — 384 passed, 22 skipped; wall 54.2 s.
  - SPEC-09 `git diff --stat <base> -- <locked tests>` — empty. SPEC-11 grep — README.md:137.
- Scope: ~975 changed lines vs budget 820 (UI unit test 257 lines vs ~130 planned: copied mount/settle helpers and
  an id-normalising markup comparison for SPEC-07a/b). Within the 2x warn band.
