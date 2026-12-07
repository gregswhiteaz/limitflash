## BUILD (TASK-6.7)
- Added `compact` to `TierGrid`, the grid + hidden hole cards to `BasicCardView`, compact CSS, acceptance file (4 tests), TierGrid unit test, §10 re-pin, one appended sweep state, README.
- `npx vitest run` (3 touched files) → 14/14 pass.
- `npx playwright test e2e/layout-sweep.spec.ts -g "tier grid|Basic drill graded|Hand tiers practice feedback"` → 24 passed.
- Measured `#app-root` bottom at 375×667 in the new state: 626.4 px (Chromium and WebKit), same as the prototype; limit 659.
- `npm test` → 151 files, 681 tests pass; coverage lines 99.76 %; wall 18.0 s.
- `npx playwright test` (6 projects) → 434 passed, 26 skipped; wall 1:08.
- `npm run typecheck`, `npm run lint` (eslint 0 warnings + prettier) clean; `npm run format` run.
