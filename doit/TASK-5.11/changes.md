# Changes — TASK-5.11

- `src/core/deal/advanced-card.ts` — added `reRaiseHands(seat, chart = FULL_RING_CHART)` (raise cells of the seat's unopened spot, BB limpers for the BB, in `HAND_CLASSES` order); `dealAdvancedCard` picks re-raise hands from it (SPEC-01..03, D-1).
- `src/core/deal/advanced-card.reachable.test.ts` — new acceptance tests SPEC-01, SPEC-02, SPEC-03.
- `src/core/deal/advanced-card-reraise-rules.test.ts` — re-pinned the draw-order mirror (SPEC-05, Q-2, all assertions kept); added unit tests SPEC-04 and SPEC-06.
- `README.md` — one sentence in the lesson 6 paragraph: a re-raise card holds only a hand the learner would have raised first (SPEC-07).

No new dependencies.
