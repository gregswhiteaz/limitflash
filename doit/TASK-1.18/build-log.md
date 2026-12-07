## BUILD (TASK-1.18) — blocked

- Baseline `npm run test:tooling` (before any change): 9 files, 32 tests passed, Vitest duration 196.49 s (wall 3:16.7).
  commands.test.ts: "npm test fails when a unit test fails" 39.2 s, "npm test excludes tooling and slow tests…" 20.3 s;
  coverage.test.ts: 66.0 s; pure-boundary lint cases 20.9 s / 8.3 s.
- Done: `tests/tooling/support/sandbox.ts`: `APP_DIRS`, exported `CONFIG_DIRS`, and `SANDBOX_DIRS = [...APP_DIRS, ...CONFIG_DIRS]`
  (same 7 dirs, same order). `runInSandbox` takes a 5th `dirs` parameter (default `SANDBOX_DIRS`). JSDoc updated.
- Blocked: Edit on the coverage test was rejected by the builder-pretool hook ("locked acceptance test").
  Both re-pin targets are still in `state.json` `locked_tests`, and there is no `relock_pending`. Wrote `blocked.json`.
  No test, lint or format run after the change, because the build is incomplete.

## BUILD (TASK-1.18) — resumed after unlock

- Applied the exact §5 re-pins to `tests/tooling/coverage.test.ts` (items 1-7) and `tests/tooling/commands.test.ts` (items 1-3).
  No assertion dropped or changed. `grep -c 'expect('`: commands 34 (unchanged), coverage 11 (was 10, +1).
  `grep -c CONFIG_DIRS commands.test.ts` = 6. `grep -nE "APP_LINES|readdirSync|REPO_ROOT" coverage.test.ts`: no match.
- `npm run format`: Prettier wrapped the coreLow call; no other change.
- `npm run test:tooling`: 9 files, 32 tests passed.
  | Measure | Before | After |
  |---|---|---|
  | Total (Vitest duration) | 196.5 s | 71.7 s (wall 1:11.9) |
  | coverage.test.ts "enforces 90%…" | 66.0 s | 1.19 s |
  | commands "npm test fails when a unit test fails" | 39.2 s | 0.75 s |
  | commands "npm test excludes tooling and slow tests…" | 20.3 s | 0.93 s |
  Other cases unchanged (commands 8.6/6.7/4.5/3.9/6.7/0 s; pure-boundary 20.8/8.2 s).
- `npm test`: 175 files, 779 tests passed. `npm run lint`: clean. `npm run typecheck`: clean.
- CI figures (SPEC-01, SPEC-05) pending the branch push by the orchestrator.

## FIX (CI run 47931407506)
- F-1: fixed. `tests/tooling/coverage.test.ts` imports `stripVTControlCharacters` from `node:util` and the `Test Files  2 passed (2)` assertion now matches the output with ANSI codes removed. No other assertion changed. The other new or changed assertions in coverage.test.ts and commands.test.ts check exit codes or existing strings, so none of them needed the same change.
  - `FORCE_COLOR=1 TOOLING_TESTS=1 npx vitest run tests/tooling/coverage.test.ts`: 1/1 passed (1.21 s, coloured output)
  - `TOOLING_TESTS=1 npx vitest run tests/tooling/coverage.test.ts`: 1/1 passed (1.21 s)
  - `npm run lint`, `npm run typecheck`: clean; `npm run format`: no files changed.
