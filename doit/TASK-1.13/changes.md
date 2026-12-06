# Changes — TASK-1.13

- `tests/tooling/coverage.test.ts` — modified. Adds `APP_LINES` (physical lines of non-test `src/ui/**/*.{ts,tsx}` in `REPO_ROOT`, an upper bound on the app's coverage lines), sizes `UI_FILLER` to `module(40 + 2·APP_LINES)` and the overallLow gap to `module(80 + 3·APP_LINES)`, and rewrites the margin comments to the spec §5 bounds (coreLow/met >= 80%, overallLow < 46%). All 10 `expect` calls unchanged and in order; same single `it`, name and timeout.

No new dependencies.

## Runtime (SPEC §9), `npm run test:tooling -- tests/tooling/coverage.test.ts`, local
- Before: 1500 ms, 1505 ms, 1511 ms (test time; median 1505 ms)
- After (APP_LINES = 87): 1523 ms, 1517 ms, 1799 ms, 1529 ms (median ~1526 ms, +1.4%; the 1799 ms run was a one-off outlier)
- CI run 47625711477 on 636156b
- Tooling run 47625711625 on 636156b
