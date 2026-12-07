# Changes — TASK-9.9

- `src/core/rank/next-rank.ts` — new pure module: `nextRankRule` (rule result of the rank above the current rank, null at Casino-ready), `conditionText` (row text per condition kind, driven by the condition data), `TOP_RANK_TEXT`.
- `src/core/rank/next-rank.test.ts` — new unit tests: SPEC-07 (`conditionText`), SPEC-08 (`nextRankRule`).
- `src/ui/NextRank.tsx` — new presentational component: "Next rank: <Name>" plus the condition list (✓/✗ mark, visually hidden "Met: "/"Not met: "), or "Top rank reached".
- `src/ui/Progress.tsx` — one `evaluateRank` memo replaces `rankOf` (A-3); renders `NextRank` under the current/best rank line.
- `src/ui/next-rank.acceptance.test.tsx` — new acceptance tests SPEC-01..SPEC-06.
- `e2e/layout-sweep.spec.ts` — additive only (SPEC-09): next-rank lines at the end of the checks of "Progress with seeded history" and "Home with best rank Regular above current rank Apprentice", and one new fixture state "Progress next-rank block with the Casino-ready conditions and Top rank reached" (dynamic imports inside `open`).
- `README.md` — Progress paragraph describes the next-rank conditions and "Top rank reached".

No new dependencies. `src/ui/app.css` untouched (the sweep passes without new CSS).
