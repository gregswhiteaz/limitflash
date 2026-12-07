# Changes — TASK-9.5

- `src/core/deck/deck-history.ts` — new: `isDeckRecord`, `deckRecordsFrom`, `recentDeckChart`, `deckTotals`, `RECENT_DECKS`.
- `src/core/deck/deck-history.acceptance.test.ts` — new: SPEC-01–SPEC-06 on the pure functions.
- `src/core/deck/deck-history.test.ts` — new: SPEC-08 unit edges.
- `src/ui/stored-answers.ts` — adds `StoredDecksContext` (default `[]`).
- `src/ui/stored-progress.tsx` — `decks` prop (validated once), session deck records, `recordDeck`, provides `StoredDecksContext`.
- `src/ui/StorageGate.tsx` — passes `view.progress.decks` in both provider branches.
- `src/ui/deck-run.ts` — `finish()` calls `recordDeck` after the finished record is stored.
- `src/ui/DeckChart.tsx` — new: the SVG chart, the visually hidden points table, the empty text.
- `src/ui/Progress.tsx` — the "Decks" section after Levels.
- `src/ui/app.css` — `.deck-chart` rule, plus `.deck-points` (a positioned, overflow-hidden wrapper that clips the hidden table; without it the table's min-content width caused horizontal scroll at 320 px).
- `src/ui/Progress.decks.acceptance.test.tsx` — new: SPEC-07.
- `src/ui/Progress.decks.test.tsx` — new: SPEC-09.
- `e2e/support/seed-answers.ts` — adds `seedDecks`.
- `e2e/layout-sweep.spec.ts` — additive: state "Progress with 30 finished decks" inserted after "Progress with seeded history"; `seedDecks` is imported dynamically inside the entry, so no existing line changed.
- `README.md` — Progress paragraph describes the Decks section.

No new dependencies.
