## BUILD (TASK-6.4)
- Implemented `ChartGrid` `highlight`/`compact`, hidden hole cards and action line once answered, grid after the Feedback section in `AdvancedFeedback`, CSS (A-2, A-3, A-4), README.
- Tests: `src/ui/AdvancedDrill.chart.acceptance.test.tsx` (5, SPEC-01..05), `src/ui/ChartGrid.test.tsx` (1, SPEC-06), one appended sweep state (SPEC-07). Loops over 169 cells end with `}, 30_000);`.
- `npx playwright test e2e/layout-sweep.spec.ts -g "chart grid"`: 6 passed (all 6 projects).
- Mutation check: with `.hole-cards[hidden]` removed the new sweep state fails (scrollHeight 801 > 667); rule restored.
- `npm test`: 143 files, 645 tests passed, wall 15.5 s. Coverage all files 99.13% stmts / 99.74% lines.
- `npx playwright test`: 408 passed, 22 skipped, wall 59.6 s. No locked test re-pinned.
- `npm run lint`, `npm run typecheck`: clean. `npm run format` run.
