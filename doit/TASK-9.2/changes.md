# Changes — TASK-9.2

- `src/core/rank/rank.ts` — new pure rank module: `RankId`, `RANKS`, `RANK_NAMES`, `RANK_RULES` (data), `meetsPercent`, `evaluateRank`, `rankOf` (SPEC-02–09).
- `src/core/rank/rank.acceptance.test.ts` — new acceptance tests: SPEC-02, 03, 04, 06, 07, 08.
- `src/core/rank/rank.test.ts` — new unit tests: SPEC-09 (rule data, values, threshold edges), SPEC-10 (`isAdvancedCard`).
- `src/core/mastery/mastery.ts` — exports the shared Advanced selector `isAdvancedCard` and uses it for "Advanced overall" (behaviour unchanged).
- `src/ui/Progress.tsx` — adds the "Rank" h2 and "Current rank: <strong data-part=\"rank\">…</strong>" between the notices and "Mastery" (Q-1).
- `src/ui/Progress.rank.acceptance.test.tsx` — new happy-dom acceptance tests: SPEC-01, 05, 11.
- `README.md` — Progress paragraph documents the rank (SPEC-14).

No new dependencies.
