## BUILD (TASK-7.12)
- Implemented D-1..D-3, A-1, A-4, A-5: `inSpotFilter`, `buildFocusDeck`, `focusFilterFrom`, `focusDeckFilter`, Focus deck records/slots in `startDeckRecord`, `resumableDeck`, `isDeckRecord`/`deckRecordsFrom`; `AdvancedDecks` with `filter`; `FocusDrill` starts/resumes Focus decks; `ResumeDeck` routes Focus.
- Re-pinned the locked TASK-10.1 test per Q-8 (one line changed, one added, none dropped).
- Fit: with the progress line the Focus card measured 610.9 (1-line action line) / 628.9 (2-line) at 375x667, failing the locked 625 check in webkit-390x844. Added `h1:has(+ .deck-progress) { margin-bottom: 4px }` in `app.css`. Re-measured (chromium and webkit, 12 cards each): card 593.4 / 611.4 (2-line is the worst case; longest Late limpers line is 52 chars, 2 lines), feedback 559.9, summary Another deck 325.4.
- Commands: `npm run typecheck` ok; `npm run lint` ok; `npm test` 182 files, 808 tests passed, coverage ok (lines 99.73%); `npm run e2e -- layout-sweep -g "Focus"` 30 passed; full `npm run e2e` 548 passed, 28 skipped; `npm run format` run.
- Scope: 19 files (budget 17; app.css outside the spec's list), ~900 changed lines (budget 800) — both warn-level.

## FIX (CI fit, F-1)
- F-1 fixed: `src/ui/app.css`, below 560 px only, `.deck-progress ~ .hole-cards { margin: 4px 0 12px }` and `.deck-progress ~ .table-diagram { margin-top: 12px }` (16 px reclaimed on deck cards; text sizes and 44 px targets unchanged). Measured at 375 x 667 with a temporary Playwright spec (deleted): Focus Late + Level 2 card with the longest real two-line action line 595.4 in Chromium and WebKit (was 611.4); forced three-line line 613.4; Basic deck card 577.4 (was 593.4); Advanced deck card 577.4 one-line, 595.4 two-line. Locked TASK-10.1 limit 625 untouched.
- Commands: `npm run format` (clean), `npm run lint` (pass), `npm run typecheck` (pass), `npm test` 182 files / 808 tests passed, `npm run e2e` 548 passed, 28 skipped, 0 failed.
