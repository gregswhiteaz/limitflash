## BUILD (2026-12-06)
- Wrote `src/core/level/level.ts` per spec §5. The replay keeps a per-level card list and, after each counted record, loops `while newest < 6 && last-50 window passes` (exact `10·credited ≥ 9·50` via `accuracyOf`; cascade per A-4). Records are skipped unless the mode is advanced/focus and the spot is non-null (A-3).
- Wrote 7 acceptance tests (`level.test.ts`) and 4 unit tests (`level-rules.test.ts`) with the spec's test names. The tests use plain `it`, not `it.each`.
- `npm run format` (Prettier reflowed the test files); `npm run lint` exit 0; `npm run typecheck` exit 0; `npm test` gave Test Files 52 passed (52) and Tests 223 passed (223). Coverage all files 99.59% lines. `level.ts` is at 100% (hidden by skipFull).
- `npm run test:tooling` gave Test Files 9 passed (9) and Tests 32 passed (32).
- SPEC-13 grep: there are no network APIs in `src/core/level`. Only the three new files were created. 322 lines in total (budget 340).
