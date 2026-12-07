
## BUILD (TASK-9.3)
- Extended `rank.ts` per spec §5 (two ranks, two condition kinds, two rules, optional `major`).
- `rank.test.ts`: four additive re-pins via Edit (RANK_RULES, RANK names, empty met list, evaluation rules list); appended SPEC-07 test without touching imports. Only two lines were replaced (names list, empty met list); no assertion removed.
- New acceptance tests: `src/core/rank/rank-casino-ready.acceptance.test.ts` (6 tests), `src/ui/Progress.casino-ready.acceptance.test.tsx` (1 test). Heavy tests end with `}, 30_000);`.
- README Progress paragraph updated.
- `npm test`: 153 files, 689 tests passed, coverage lines 99.76%; wall 18.0 s.
- `npm run e2e`: 434 passed, 26 skipped; wall 1m08.6s.
- `npm run lint` and `npm run typecheck`: clean. `npm run format` run.
- Locked TASK-9.2 acceptance files unchanged and passing.
