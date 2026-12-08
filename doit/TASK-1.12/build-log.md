## Build (BUILD mode)

- Added `tools/chart/refresh.ts`, `tools/chart/resolve-ts.js`, the `chart:refresh` script, `tests/tooling/chart-refresh.test.ts`, the AC#4 change in `chart.test.ts`, and README docs.
- Never ran the command against the repo; all runs used `mkdtemp` projects. `git diff` shows `src/core/chart/full-ring.json` and its manifest unchanged.
- Mutation check for SPEC-05: removing either skip `return` in `chart.ts` (lines 123, 131) made `parseChart lists every malformed grid and cell problem` fail. `chart.ts` was restored, and `git diff` for it is empty.
- The docs acceptance test needs the literal `` `npm run chart:refresh` `` span, so the README paragraph names it alongside the `-- <path>` form.
- `npm run lint`: 0. `npm run typecheck`: 0. `npm run format`: run.
- `npm test`: 206 files, 904 tests passed (coverage thresholds met).
- `npm run test:tooling`: 11 files, 41 tests passed (new file: 4/4).
- `npm run build`: 0.
- SPEC-07 command (src/ui etc. diff empty, no network strings in tools/chart): ok.
