## BUILD (TASK-9.4)
- New pure module `src/core/recall/recall.ts` per spec §5 (Set of pending card keys via `cardKey`, `accuracyOf`, `meetsPercent`).
- Progress: recall section after the Mastery table, before Levels (memoized per `answers`).
- Tests: `recall.acceptance.test.ts` (7 tests, SPEC-01–07), `recall.test.ts` (1 test, SPEC-08), `Progress.recall.acceptance.test.tsx` (1 test, SPEC-09). No heavy loops.
- `e2e/layout-sweep.spec.ts`: 3 expects appended to the "Progress with seeded history" check; no existing line changed.
- README Progress paragraph updated.
- `npm test`: 156 files, 698 tests passed, coverage lines 99.76%; wall 18.4 s.
- `npm run e2e`: 434 passed, 26 skipped; wall 68.9 s.
- `npm run lint`, `npm run typecheck`: clean. `npm run format` run. Locked Progress acceptance files unchanged and passing.
