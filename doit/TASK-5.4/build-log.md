# Build log — TASK-5.4

## BUILD
- Added private `limpRound` in `advanced-card.ts`; limpers branch in `priorActionFor`; `bbReRaiseStory` now calls `limpRound` (same draw order: `int(min(3, 8)) = int(3)` then `chooseInOrder`). Locked TASK-5.3 tests pass unchanged.
- Tests: `advanced-card.limpers.test.ts` (SPEC-01..03, seeds 61-63), `advanced-card-limpers-rules.test.ts` (SPEC-05..09, seeds 1, 7, 11, 0-99, 65, 66), `AdvancedDrill.limpers.test.tsx` (SPEC-04, seed 64 — deals both BB and non-BB cards, no seed change needed). Every 10,000-draw `it` ends with a bare `}, 30_000);`.
- Q-2 re-pin in `advanced-card.test.ts` (one assertion replaced); unbuilt lists in raise-rules / reraise-rules swapped per D-5. README updated.
- `npm run format` — done. `npm run lint` — clean. `npm run typecheck` — clean.
- `npm test` — 67 files, 275 tests passed; coverage 99.63% lines overall.
- `npm run e2e` — 132 passed, 22 skipped.
