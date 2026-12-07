## BUILD (TASK-7.13)
- Wired `useSettings().deckSize` as the default new-deck size in `useDeckRun`; updated doc comments and README.
- Added `src/ui/deck-size.acceptance.test.tsx` (4 tests, loops end `}, 30_000);`), appended 2 unit tests to `src/ui/deck-drill.test.tsx`, one additive sweep state.
- Fixed one lint error (react-hooks/globals) in the settings probe by assigning in `useEffect`.
- `npm test`: 172 files, 766 tests passed (wall 19 s). `npm run lint`: clean (0 warnings, Prettier OK). `npm run typecheck`: clean.
- `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "deck size 10 from Settings"`: 6 passed.
- Full e2e `npx playwright test`: 478 passed, 26 skipped (wall 76 s).
- SPEC-09 grep check passes. `npm run format` run.
