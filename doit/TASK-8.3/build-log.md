## BUILD (TASK-8.3)
- Added `justification` to `ChartSpot` with parse validation and `spotJustification`; justification section under the grid in `Chart`; CSS; one appended sweep state (plus imports and the longest-spot constant, additive only); README sentence.
- Locked tests untouched except the additive sweep append: `git diff e2e/layout-sweep.spec.ts` has 0 removed lines; `Chart.acceptance.test.tsx` and `Chart.details.acceptance.test.tsx` pass unchanged.
- `npm run typecheck` pass; `npm run lint` pass (eslint --max-warnings 0 + prettier check).
- `npm test`: 145 files / 657 tests pass, coverage thresholds met, wall 15 s.
- `npm run e2e`: 422 passed, 26 skipped, 0 failed, wall 63 s (new state passes in all projects).
- `npm run format` run.
- Scope: 7 files (budget 7); about 205 changed lines (budget 260).
