## BUILD (TASK-10.3)
- Exported `ANSWER_TIMERS`; added `setTimer` (shares a `save` with `setDeckSize`); added the Answer timer fieldset; README sentence.
- Tests: new `src/ui/Settings.timer.acceptance.test.tsx` (SPEC-01..04), SPEC-05 unit test in `src/ui/stored-settings.test.tsx`, sweep state with `expect.poll(readStoredSettings)` before reload (A-3).
- Q-2 re-pins applied in `src/ui/Settings.acceptance.test.tsx:90` and `e2e/layout-sweep.spec.ts` (Prettier wrapped the re-pinned line over 3 lines); no assertion changed.
- `npm run format`; `npm test`: 194 files, 863 tests passed, coverage lines 99.6%; `npm run lint`: clean; `npm run typecheck`: clean.
- `npm run build`: ok; `npx playwright test e2e/layout-sweep.spec.ts -g "Settings"`: 30 passed (all projects).
