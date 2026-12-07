## BUILD (TASK-9.8)

- Added `higherRank`/`parseRankId`; `addAnswer(record, highestRank?)` in both stores (one transaction, abort on sync throw); `storeAnswer` pass-through; provider `best`/`bestAfter` with a synchronously updated ref; StorageGate passes the loaded slot; deck run and lesson practice write the best inside their chain steps; Home/Progress markup per D-4; App.test.tsx re-pinned; README updated.
- Tests: `src/storage/store-best-rank.test.ts`, `src/ui/best-rank.acceptance.test.tsx` (5), `src/ui/best-rank.test.tsx`, `rank.test.ts::higherRank and parseRankId`; sweep: one new state plus additive lines (git diff shows 0 removed lines in `e2e/layout-sweep.spec.ts`).
- `npm test`: 164 files, 718 tests passed, 18.3 s wall; coverage lines 99.71%.
- `npm run lint`, `npm run typecheck`: clean. `npm run format` run.
- `npx playwright test e2e/layout-sweep.spec.ts -g "Home|Progress"`: 102 passed, 24.9 s.
- `npm run e2e`: 448 passed, 26 skipped, 1:11 wall.
