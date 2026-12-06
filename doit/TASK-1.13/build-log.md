## BUILD — TASK-1.13

- Edited `tests/tooling/coverage.test.ts` per spec §5: `APP_LINES` via recursive `readdirSync` + `readFileSync` on `REPO_ROOT/src/ui`, `FILLER_FUNCTIONS = 40 + 2A`, `GAP_FUNCTIONS = 80 + 3A`, comments corrected. Expect lines byte-identical (checked with `git diff | grep expect(` → no changed lines).
- Baseline coverage test: 1500/1505/1511 ms. After: 1523/1517/1799/1529 ms.
- Judge step 2 (temp `src/ui/zz-big.ts` 1000 fns + test calling all): green. Contrast with gap `module(80)`: fails (overallLow output lacks `70%` / global threshold). Restored.
- Judge step 3 (temp `zz-big.ts` only, uncovered): green. Temp files deleted.
- `npm run format` ok; `npm run lint` ok; `npm run typecheck` ok; `npm test` 58 passed (13 files); `npm run test:tooling` 18 passed (6 files).
- `git status`: only `tests/tooling/coverage.test.ts` modified (outside `doit/`).
