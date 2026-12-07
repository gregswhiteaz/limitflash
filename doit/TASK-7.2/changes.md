# Changes — TASK-7.2

- `src/core/deck/deck.ts` — new: pure seeded deck builder (`DeckCardOrigin`, `BasicDeckCard`, `AdvancedDeckCard`, `dueShare`, `buildBasicDeck`, `buildAdvancedDeck`). Phase 1 picks every key (due share, new draws, soonest-due fill), phase 2 deals suits and prior actions from the same stream.
- `src/core/schedule/schedule.ts` — modified: added `ParsedCardKey` and `parseCardKey` (inverse of `cardKey`, validated against `HAND_CLASSES` and `DRILLABLE_SPOTS`).
- `src/core/deck/deck.test.ts` — new: acceptance tests SPEC-01..SPEC-08 (AC#1–AC#8).
- `src/core/deck/deck-rules.test.ts` — new: unit tests SPEC-09..SPEC-13.
- `src/core/schedule/parse-card-key.test.ts` — new: unit test SPEC-14.

No new dependency.
