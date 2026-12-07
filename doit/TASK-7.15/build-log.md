## BUILD (2026-12-07)
- Storage: `putDeck`/`readDecks` (IndexedDB + memory), `storeSchedule` split from `storeAnswer`, `schedulesFrom`, `deck-record.ts` (interfaces; one `as unknown as StoredValue` cast where the slot/deck records cross into `StoredValue`).
- UI: `StoredProgressProvider` in StorageGate; `useDeckRun` (serial chain: putDeck → slot at start; addAnswer → session refresh + feedback → storeSchedule → slot); drills dispatch stream (test hooks, unchanged body) vs deck mode. `useDeckRun` also returns `elapsed()` and `answer` takes an optional `onShown` callback (used for Advanced `onAnswered`) — small additions to the spec'd hook signature.
- Re-pins: only expected values changed in the 4 unlocked e2e specs; hole-cards offset found by search: smallest k = 4276 (seed 1994045620).
- `npm run format` ok; `npm run lint` 0 problems, Prettier clean; `npm run typecheck` ok.
- `npm test`: Test Files 118 passed (118), Tests 448 passed (448); coverage thresholds met (overall lines 99.5%; deck-record.ts and schedule.ts 100% lines).
- `npm run test:tooling`: 9 files, 32 tests passed.
- `npx playwright test` (4 re-pinned + new journey): 10 passed.
- `npm run e2e` (full): 300 passed, 22 skipped, 47.0 s (wall 48 s).
