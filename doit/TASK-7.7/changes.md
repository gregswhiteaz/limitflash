# Changes — TASK-7.7

- `src/ui/deck-run.ts` — `useDeckRun` gains `end()`: early end with the Q-3 count (pending retries dropped), `noteDeck(null)`, finished record once on the shared chain (shared `finish()` with `next()`), deferred end while an answer is saving (A-3); `next()` ignored after an end.
- `src/ui/deck-view.tsx` — new `EndDeck({ onEnd })` button ("End deck", class `end-deck`).
- `src/ui/BasicDrill.tsx` — `BasicDeck` renders `EndDeck` after `DeckProgress`.
- `src/ui/AdvancedDrill.tsx` — `AdvancedDeck` renders `EndDeck` after `DeckProgress`.
- `src/ui/app.css` — `#app-root { position: relative }` and `.end-deck` pinned top-right on the Back to Home row (≥ 44 × 44, no added height).
- `README.md` — End deck paragraph in the Basic drill text (SPEC-11).
- `src/ui/deck-end-early.acceptance.test.tsx` — new acceptance tests SPEC-01..06.
- `src/ui/deck-drill.test.tsx` — `ending a deck early` unit test (SPEC-07 a–g); `resumableOf` import.
- `e2e/layout-sweep.spec.ts` — `EndDeck` import and two appended `SWEEP_STATES` entries (SPEC-09).
- `e2e/continue-double-tap.spec.ts` — value-only re-pin: "End deck" added to the button lists (SPEC-08).
- `e2e/feedback-double-tap.spec.ts` — value-only re-pin: "End deck" added to the button lists (SPEC-08).
- `e2e/pages-base-path.spec.ts` — value-only re-pin: "End deck" added to the button lists (SPEC-08).
- `src/ui/BasicDrill.test.tsx` — value-only re-pin: deck screen button count 5 → 6 (SPEC-08).

No new dependency.
