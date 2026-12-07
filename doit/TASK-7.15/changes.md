# Changes — TASK-7.15

- `src/core/deck/deck-record.ts` — new: pure deck record and unfinished-deck slot formats (Q-1, Q-2): `DECK_RECORD_VERSION`, `DeckMode`, `DeckStatus`, `DeckRecord`, `SlotCard`, `UnfinishedDeck`, `deckId`, `startDeckRecord`, `unfinishedDeckOf`.
- `src/core/deck/deck-record.test.ts` — new: unit tests SPEC-06.
- `src/core/schedule/schedule.ts` — modified: added `schedulesFrom` (keeps only entries passing `isCardSchedule`).
- `src/core/schedule/schedules-from.test.ts` — new: unit tests SPEC-11 (pure part).
- `src/storage/progress-store.ts` — modified: `putDeck` / `readDecks` on `ProgressStore` and the IndexedDB store (D-6).
- `src/storage/memory-store.ts` — modified: `putDeck` / `readDecks`; `clearProgress` clears decks.
- `src/storage/store-answer.ts` — modified: schedule half split out as exported `storeSchedule`; `storeAnswer` = `addAnswer` + `storeSchedule` (D-7).
- `src/storage/store-answer.test.ts` — modified: added SPEC-14 case.
- `src/storage/decks.test.ts` — new: unit tests SPEC-13.
- `src/ui/stored-progress.tsx` — new: `StoredProgressContext` / `StoredProgressProvider` (session answers and validated schedules, refreshed per stored answer; D-8).
- `src/ui/StorageGate.tsx` — modified: loaded and unavailable views use `StoredProgressProvider`.
- `src/ui/deck-run.ts` — new: `useDeckRun` hook (deck start, serial write chain, save-before-feedback, rollover).
- `src/ui/BasicDrill.tsx` — modified: dispatches to the unchanged seeded stream (test hooks) or deck mode; new `seeds` prop.
- `src/ui/AdvancedDrill.tsx` — modified: same dispatch; deck mode built from the session's unlocked levels; new `seeds` prop.
- `src/ui/deck-drill.acceptance.test.tsx` — new: acceptance SPEC-01, 02, 03, 05.
- `src/ui/deck-drill.test.tsx` — new: unit SPEC-07, 08, 09, 10, 11 (drill), 12, 15, plus the no-provider path (A-7).
- `e2e/deck-storage.spec.ts` — new: e2e journey SPEC-04.
- `e2e/basic-drill-seed.spec.ts` — re-pin (locked, TASK-4.2): expected codes from deck dealing (deck 1 + first 10 of deck 2).
- `e2e/feedback-double-tap.spec.ts` — re-pin (locked, TASK-6.10): deal1..3 = deck cards 0–2.
- `e2e/continue-double-tap.spec.ts` — re-pin (locked, TASK-6.11): deal1..2 = deck cards 0–1.
- `e2e/hole-cards.spec.ts` — re-pin (locked, TASK-4.3): offset +735 → +4276 (deck card 0 is As Kh); precondition uses `buildBasicDeck(...)[0]`.
- `README.md` — Basic drill, Advanced drill and Storage paragraphs describe decks, save-before-feedback, the deck record and the unfinished-deck slot.

No new dependency.
