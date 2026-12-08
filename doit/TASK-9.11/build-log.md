## BUILD (TASK-9.11)
- Widened `advancedSpot` in `src/core/mastery/mastery.ts` to advanced-or-focus (D-1). No other source change.
- Re-pinned 4 unit assertions per spec §5 (Q-2), no assertion dropped; added the Focus-counts mastery unit test.
- Wrote `src/core/rank/focus-counted.acceptance.test.ts` (3 tests) and `src/ui/Progress.focus.acceptance.test.tsx` (4 tests).
  Checked against the old `mastery.ts`: SPEC-03 and SPEC-02 fail there, as the spec expects; AC#1/#4/#5/#6 tests pin existing behaviour.
  SPEC-03 level-3 order: 44 C, 15 W, 1 C so no 50-card window (Focus cards included) reaches 90%, keeping level 3 newest.
- README Progress paragraph updated (SPEC-10 grep passes).
- Commands: `npm run format` (clean); `npm test` 193 files / 858 tests passed, coverage all files 98.93% lines;
  `npm run lint` 0 warnings; `npm run typecheck` clean; `npm run build` ok;
  `npx playwright test e2e/layout-sweep.spec.ts -g "Progress"` 78 passed;
  offline-journey/storage-failure Progress e2e 4 passed.
- `git diff main --stat -- src/ui ':!*.test.tsx'` is empty (SPEC-09).
