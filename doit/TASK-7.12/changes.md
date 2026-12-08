# Changes — TASK-7.12

- `src/core/deal/level-deal.ts` — export `inSpotFilter` (level and seat-group check); `dealableSpots` uses it (D-3).
- `src/core/deck/deck.ts` — optional `filter` on `AdvancedDeckOptions` applied to new-card pools, due and soonest cards; `buildFocusDeck` (D-2).
- `src/core/focus/focus-filter.ts` — `focusFilterFrom` (validates a stored filter, own properties only, A-1) and `focusDeckFilter` (A-4).
- `src/core/deck/deck-record.ts` — `DeckMode` adds `'focus'`; `filter` on Focus records; `startDeckRecord` filter argument with RangeErrors.
- `src/core/deck/resume.ts` — Focus slots/records (record keys plus `filter`, filter normalised), `MODE_WORDS.focus`.
- `src/core/deck/deck-history.ts` — `isDeckRecord`/`deckRecordsFrom` accept Focus records with exactly one extra `filter` key, normalised.
- `src/ui/deck-run.ts` — `filter` option passed to `startDeckRecord`.
- `src/ui/AdvancedDrill.tsx` — `AdvancedDecks` exported; optional `filter` on `AdvancedDecks`/`AdvancedDeck` gives mode `focus`, `buildFocusDeck`, h1 "Focus drill" (D-1).
- `src/ui/FocusDrill.tsx` — props `seeds`, `deckSize`, `resume`; Start mounts `AdvancedDecks` with the filter behind the discard gate; `FocusRun` removed.
- `src/ui/ResumeDeck.tsx` — Focus decks resume in `FocusDrill`.
- `src/ui/app.css` — `h1:has(+ .deck-progress)` bottom margin 4px, so the Focus deck card (progress line added) fits 375 x 667 within 625 px (worst case 611.4). Not in the spec's file list; needed for the fit requirement.
- `src/core/deck/focus-deck.acceptance.test.ts` — new: SPEC-01, SPEC-02, SPEC-06.
- `src/ui/focus-deck.acceptance.test.tsx` — new: SPEC-03, SPEC-04, SPEC-05, SPEC-07.
- `src/core/focus/focus-filter.test.ts` — SPEC-08 units (`focusFilterFrom`, `focusDeckFilter`, `inSpotFilter`, Any/Any equals Advanced).
- `src/core/deck/resume.test.ts` — SPEC-08 Focus slot/record round trip and text; "unknown mode" case renamed "mode of another record" plus a real unknown mode case.
- `src/ui/FocusDrill.drill.acceptance.test.tsx` — locked TASK-10.1 re-pin (Q-8): deck id `deck-…` plus a check it equals the stored deck record id. No assertion dropped.
- `e2e/layout-sweep.spec.ts` — one additive entry "Focus deck summary, Late + Level 2" (SPEC-09).
- `e2e/support/seed-answers.ts` — `readStoredDecks(page)`.
- `README.md` — Focus drill and Resume deck paragraphs (SPEC-10).

No new dependencies.
