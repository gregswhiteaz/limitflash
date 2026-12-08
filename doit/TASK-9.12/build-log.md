# Build log — TASK-9.12

## BUILD
- Added `AppStorage.resetProgress()`, `ResetProgressContext`, the generation key remount and the shared `ResetConfirmation` in `StorageGate.tsx`; the Reset progress flow in `Settings.tsx`.
- Tests: `src/storage/reset-progress.test.ts` (1), `src/ui/Settings.reset.acceptance.test.tsx` (7), `e2e/progress-reset.spec.ts` (1), two appended sweep states. Q-3 re-pins applied to the 4 locked lines exactly as specified.
- Mutation check: with the generation key fixed at 0, SPEC-04 and SPEC-05 fail (session caches survive), so they guard the remount.
- `npm run format` ok; `npm run lint` ok; `npm run typecheck` ok; `npm test` 206 files, 904 tests passed; `npm run build` ok.
- e2e (all projects): `progress-reset`, `storage-failure`, `privacy` 8 passed; layout sweep Settings/reset/storage states + registration check 70 passed, 8 skipped (probes outside 375x667); route-table touch-target and axe scans 4 passed, 8 skipped.
- Scope: ~850 changed lines vs budget 750 (warn band), mostly the 390-line acceptance test with its seeding helpers; 10 code/test files vs budget 11.
