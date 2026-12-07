# Build log — TASK-9.5

## BUILD
- Added the pure module `deck-history.ts`, session deck records (`StoredDecksContext`, `recordDeck`, StorageGate wiring, `finish()` hook), `DeckChart.tsx`, the Progress "Decks" section, the CSS, tests for SPEC-01–09, `seedDecks`, and one sweep state. Updated the README.
- The first sweep run failed at 320 px (scrollWidth 362): the `.visually-hidden` table keeps its min-content width (its nowrap caption). Fix: wrap the table in `div.deck-points` (position relative, overflow hidden). The table markup is unchanged from the spec.
- `npm test`: 160 files, 707 tests passed, coverage held (deck-history.ts 100% lines). Wall time 19 s.
- `npm run lint`: clean (0 warnings). `npm run typecheck`: clean.
- `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with"`: 12 passed.
- `npm run e2e` (full): 440 passed, 26 skipped (slow opt-in). Wall time 70 s.
- Locked Progress acceptance files (TASK-9.1–9.4) and TASK-7.x deck acceptance files: unchanged and passing. The sweep diff has 0 removed lines.
- Scope: 15 files and about 943 changed lines, against a budget of 14 / 850 (warn level). The overage is test code and the README.
- `npm run format` was run.
