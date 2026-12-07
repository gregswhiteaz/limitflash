## BUILD (TASK-6.3)
- Added `src/core/reason/reason.ts` (handWords, advancedReason), the Feedback `reason` prop, the hidden-table-after-answer in `AdvancedCardView`, reason CSS, README paragraph, and one additive layout-sweep state.
- Tests: `src/core/reason/reason.test.ts` (4), `src/core/reason/reason-rules.test.ts` (2), `src/ui/AdvancedDrill.reason.test.tsx` (2), +1 in `src/ui/Feedback.test.tsx`. The 47 x 169 loop ends with `}, 30_000);`.
- `npm test`: Test Files 81 passed (81), Tests 320 passed (320); coverage all files 99.22% stmts / 99.66% lines.
- `npm run lint`, `npm run typecheck`: exit 0. `npm run format` run.
- `npx playwright test --list`: Total 186 tests in 13 files. `npm run e2e`: 164 passed, 22 skipped (probes outside 375x667). New sweep state passes in all 6 projects.
- `npm run test:tooling`: Test Files 9 passed, Tests 32 passed.
- SPEC-12 grep check: OK.
