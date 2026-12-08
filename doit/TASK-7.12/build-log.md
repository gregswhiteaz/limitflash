## BUILD (TASK-7.12)
- Implemented D-1..D-3, A-1, A-4, A-5: `inSpotFilter`, `buildFocusDeck`, `focusFilterFrom`, `focusDeckFilter`, Focus deck records/slots in `startDeckRecord`, `resumableDeck`, `isDeckRecord`/`deckRecordsFrom`; `AdvancedDecks` with `filter`; `FocusDrill` starts/resumes Focus decks; `ResumeDeck` routes Focus.
- Re-pinned the locked TASK-10.1 test per Q-8 (one line changed, one added, none dropped).
- Fit: with the progress line the Focus card measured 610.9 (1-line action line) / 628.9 (2-line) at 375x667, failing the locked 625 check in webkit-390x844. Added `h1:has(+ .deck-progress) { margin-bottom: 4px }` in `app.css`. Re-measured (chromium and webkit, 12 cards each): card 593.4 / 611.4 (2-line is the worst case; longest Late limpers line is 52 chars, 2 lines), feedback 559.9, summary Another deck 325.4.
- Commands: `npm run typecheck` ok; `npm run lint` ok; `npm test` 182 files, 808 tests passed, coverage ok (lines 99.73%); `npm run e2e -- layout-sweep -g "Focus"` 30 passed; full `npm run e2e` 548 passed, 28 skipped; `npm run format` run.
- Scope: 19 files (budget 17; app.css outside the spec's list), ~900 changed lines (budget 800) — both warn-level.
