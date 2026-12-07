## BUILD (TASK-6.5)
- Added `chartAnswerText` in `src/core/answer/answer.ts`; `AdvancedDrill` passes "Your answer"/"Chart" lines; `Feedback` renders lines before the reason; row CSS orders lines then reason; README sentence; one additive layout-sweep state.
- Tests: `src/core/answer/chart-answer-text.test.ts` (1, the 47 x 169 loop ends with `}, 30_000);`), `src/ui/AdvancedDrill.compare.test.tsx` (5).
- `npm test`: Test Files 83 passed (83), Tests 326 passed (326); coverage all files 99.23% stmts / 99.66% lines.
- `npm run lint`, `npm run typecheck`: exit 0. `npm run format` run.
- `npm run e2e`: 170 passed, 22 skipped (probes outside 375x667); new sweep state passes in all 6 projects.
- SPEC-09 grep check: OK.
