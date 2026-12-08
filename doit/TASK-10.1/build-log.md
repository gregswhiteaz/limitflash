# Build log — TASK-10.1

## BUILD
- Added the pure helpers `spotFilterOf`, `dealFocusCard`, `hasFocusSpots` to `focus-filter.ts` over the existing `dealableSpots` / `dealLevelCard`.
- `FocusDrill.tsx`: Start button (Q-1 "Start", disabled per Q-4) swaps to `FocusRun` (heading "Focus drill" per Q-2), which reuses `AdvancedCardView` / `AdvancedFeedback`, deals in the Continue handler, and stores each answer on a serial background chain (`storeAnswer` then `recordAnswer`, nothing when `store === null`); deckId `focus-<startedAt>-<seed>` (Q-3).
- Q-5 re-pin applied to `src/ui/FocusDrill.acceptance.test.tsx` (one line; no assertion dropped).
- Three additive sweep entries; `readStoredAnswers` helper is imported dynamically in the card state's check so the locked file stays additive.
- Fit at 375x667 (local, chromium and webkit): chooser Start bottom 550.9; drill card #app-root bottom 576.9 / 594.9 (varies with the dealt card); feedback #app-root bottom 559.4. All <= 625.
- Commands: `npm test` 180 files / 797 tests passed (coverage thresholds met; `focus-filter.ts` 100%); `npm run lint` clean; `npm run typecheck` clean; `npm run e2e -- layout-sweep -g "Focus drill"` 24 passed; full `npm run e2e` 542 passed, 28 skipped; `npm run format` run.
