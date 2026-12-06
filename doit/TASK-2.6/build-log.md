## BUILD (round 1)
- Added `src/storage/migrations.ts` (ported from TLH, `fail` passed in instead of the WeakMap) and reworked `openDatabase`/`openProgressStore` in `src/storage/progress-store.ts` per spec section 5. Production schema stays at v1.
- Wrote `src/storage/migrations.acceptance.test.ts` (SPEC-01..04) and `src/storage/migrations.test.ts` (SPEC-05..08). Fixture schemas 2 and 3 exist only in the test files. TASK-2.5's locked tests are unchanged.
- Mutants from spec section 10, each run once against the acceptance file and then reverted: reverse order (2 failed), always start at step 0 (3 failed), `fail` without `abort()` (1 failed), only the last step (2 failed).
- `npm run format`: ok. `npm test`: 38 files, 160 tests passed, coverage thresholds met (99.58% lines overall). `npm run lint`: exit 0. `npm run typecheck`: exit 0.
- SPEC-10: no files under src/ui, e2e or index.html changed. SPEC-11: 0 matches in added src lines.
- Scope: about 640 changed lines against a budget of 560 (warn level). The extra comes from the copied fixture and dump helpers that both test files need (spec section 3: copy, don't import locked test modules).
- README "Storage" paragraph added (SPEC-12).
