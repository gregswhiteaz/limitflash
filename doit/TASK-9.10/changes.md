# Changes — TASK-9.10

- `src/core/rank/rank.ts` — rule evaluation moved into the internal `evaluateRules(pools, newest)` shared by `evaluateRank` and the new one-pass `rankChanges(history, deckId)` (D-3); adds `RankStep`, `RankChange`, `rankChangeText`.
- `src/ui/deck-run.ts` — `useDeckRun` returns `rankChanges`, memoised and computed only once the deck has ended (D-4, A-4).
- `src/ui/deck-view.tsx` — `DeckSummary` optional `rankChanges` prop: one `p.rank-change[data-part="rank-change"]` per change after the level lines, before the actions.
- `src/ui/BasicDrill.tsx` — passes `run.rankChanges` to `DeckSummary`.
- `src/ui/AdvancedDrill.tsx` — passes `run.rankChanges` to `DeckSummary`.
- `src/ui/app.css` — `.rank-change` shares the `.level-unlocked` rule.
- `README.md` — deck summary paragraph names the rank-change line.
- `src/core/rank/rank-changes.test.ts` — new, SPEC-06 unit and property tests.
- `src/ui/rank-change.acceptance.test.tsx` — new, SPEC-01..05 acceptance tests.
- `src/ui/rank-change.test.tsx` — new, SPEC-07 rendering and session edge cases.
- `e2e/layout-sweep.spec.ts` — one appended `SWEEP_STATES` entry (SPEC-08); no existing line changed.

No new dependency.
