## BUILD (TASK-5.11)
- Added `reRaiseHands` and the re-raise hand pick in `dealAdvancedCard`; re-pinned `advanced-card-reraise-rules.test.ts` line 55 mirror (Q-2); new acceptance file `advanced-card.reachable.test.ts` (SPEC-01..03); unit tests SPEC-04, SPEC-06; README sentence (lesson 6).
- Focused run: `npx vitest run src/core/deal/advanced-card.reachable.test.ts src/core/deal/advanced-card-reraise-rules.test.ts` → 9 passed.
- `npm run format` done; `npm run lint` clean; `npm run typecheck` clean.
- `npm test` → 186 files, 828 tests passed; coverage 99.58% lines overall.
- `npm run e2e` → 580 passed, 60 skipped (unchanged layout sweep).
