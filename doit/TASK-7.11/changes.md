# Changes — TASK-7.11

- `src/core/deal/edge-hands.ts` — new: `spotHands(spot, chart)` splits a spot's candidate hands into edge hands and obvious folds (re-raise spots keep only `reRaiseHands(seat)`), memoised per chart and spot (A-1, A-2, D-3).
- `src/core/deck/deck.ts` — `planDeck` passes the free slot count to `drawNew` (A-3); `buildAdvancedDeck` draws new cards from per-spot edge/fold pools with the floor(N/5) fold budget, fold iff `random.int(r) < b`, and fewer new cards when edge hands run out (D-1, D-2, D-4); dropped the now unused `HAND_CLASSES` import.
- `src/core/deal/edge-hands.acceptance.test.ts` — new: SPEC-01, SPEC-02.
- `src/core/deck/deck-edge.acceptance.test.ts` — new: SPEC-03..SPEC-06.
- `src/core/deck/deck-rules.test.ts` — appended SPEC-07 and SPEC-08 unit tests.
- `README.md` — Advanced deck paragraph: new cards favour edge hands, at most 20% obvious folds, re-raise cards only reachable hands (SPEC-09).
- `src/ui/deck-progress.acceptance.test.tsx` — Q-6 re-pin: seed 18 → 7 in the "7 / 20" test (its precondition was already an explicit `expect`).
- `src/ui/deck-drill.acceptance.test.tsx` — Q-6 re-pin: S1 5 → 1; the hidden precondition (card 1's Fold is not Wrong, else the next deck starts with a due card and the S2 search never finds limpers) is now an explicit `expect`; the S2 `while` loop got a bounded guard (S2 < 1000) so it fails loudly instead of hanging; `type Answer` import.
- `src/ui/deck-discard.test.tsx` — Q-6 case (e): clicks the chart-correct answer of the first card (checked to be the shown card) instead of the first button; removed the now unused `firstAdvancedAnswer` helper; imports.
- `doit/TASK-7.11/changes.md`, `doit/TASK-7.11/build-log.md` — build records.

No new dependencies.
