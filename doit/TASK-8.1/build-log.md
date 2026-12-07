# Build log — TASK-8.1

## BUILD
- Core: `chart-grid.ts` reuses `DRILLABLE_SPOTS`, `answerFor`/`chartAnswer`/`chartAnswerText`, `chartCell`, `handClassAt`, `SITUATIONS`.
- UI: `ChartGrid` (native table, D-4) and `Chart` (two selects, Q-1/Q-3), `chart` route, three action tokens (Q-2).
- Tests: `chart-grid.test.ts` (2, oracle = `full-ring.expected.tsv`), `Chart.acceptance.test.tsx` (8; the 47-spot loop ends with `}, 30_000);`), one sweep state "Chart CO limpers" (selectOption / press('Enter')).
- Re-pins exactly per qa.md / spec §10; each only adds the Chart entry, no assertion dropped. Other locked tests unchanged and passing.
- `npx playwright test e2e/layout-sweep.spec.ts -g "Chart CO limpers"`: 6 passed (all projects).
- `npm run format`, `npm run lint`, `npm run typecheck`: clean.
- `npm test`: 139 files, 625 tests passed, coverage All files 99.11% stmts / 99.74% lines; wall 15.1 s.
- `npx playwright test`: 396 passed, 22 skipped (probe tests outside 375x667); wall 56.6 s.
