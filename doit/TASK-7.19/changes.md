# Changes — TASK-7.19

- `src/core/deal/edge-hands.ts` — edge predicate now excludes folding Trash hands (`tier <= weakest + 1 && tier !== 'trash'`); doc comment updated.
- `src/core/deal/edge-hands.acceptance.test.ts` — oracle amended (Trash exclusion, re-raise candidates from source cell); new all-drillable-spots test (SPEC-01, BB blind-defence [82, 87]); CO unopened test renamed and re-pinned to 73 / 96 (SPEC-02). Unlocked from TASK-7.11.
- `src/core/deck/deck-edge.acceptance.test.ts` — oracle `obviousFolds` counts folding Trash hands; 1,000-deck test adds CO unopened Trash-fold assertions and non-vacuity check (SPEC-04); BTN edge set 73 and BTN obvious-fold picks skipped (A-2, SPEC-05). Unlocked from TASK-7.11.
- `src/core/deck/deck-rules.test.ts` — level-1 spots with folds 5 -> 8, spots with no folds 25 -> 10 (SPEC-06).
- `README.md` — edge-hand sentence adds "except a Trash hand the spot folds".

No new dependencies.
