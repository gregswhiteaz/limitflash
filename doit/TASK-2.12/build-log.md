## BUILD

- Added `routeScreens` / `expectTouchTargetsOnScreens` and a count return to `expectTouchTargets` in `e2e/support/layout.ts`.
- Sweep (additive): BB limpers state, four touch tests, one header comment line. Note: spec §5 names `LAYOUT_FIXTURES['BB limpers']`, but that card lives in `ACTION_FIXTURES` (`src/ui/advanced-fixtures.ts:84`, the line the spec cites); `LAYOUT_FIXTURES` has no such key. Used `ACTION_FIXTURES['BB limpers']` (no `src/` change).
- README sentence added.
- AC#2 shown failing as intended: logged message was `Touch targets under 44 x 44 CSS px on Tiny stub (#/tiny):` / `- button "Tap" (40 x 40)`; mutating the stub button to 44 x 44 made the test fail (no error raised). Reverted.
- `npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667 --project=webkit-375x667 -g "touch|BB limpers|registered in the sweep"`: 14 passed.
- `npm run lint`: clean. `npm run typecheck`: clean. `npm test`: 184 files, 819 tests passed. `npm run e2e`: 570 passed, 44 skipped (probes outside 375x667). `npm run format` run.
