## BUILD (2026-12-06)
- Created `src/core/accuracy/accuracy.ts` per spec §5 (time-out flag forces Wrong; unknown grade throws RangeError with 20-char echo; `formatPercent` uses `tenths = (N - N % D) / D`), plus `accuracy.test.ts` (SPEC-01..05, 5 tests) and `accuracy-rules.test.ts` (SPEC-06..09, 4 tests; SPEC-06 checks all a ≤ 400 against a BigInt reference).
- `npm run format`: clean. `npm run lint`: exit 0, no warnings (replaced non-null assertions with `?? NaN`). `npm run typecheck`: exit 0.
- `npm test`: Test Files 25 passed (25), Tests 106 passed (106); coverage thresholds pass (All files 100% lines).
- `npm run test:tooling`: Test Files 6 passed (6), Tests 20 passed (20).
- SPEC-11 network grep over `src/core/accuracy`: no matches. 230 lines across 3 files (budget 260).
