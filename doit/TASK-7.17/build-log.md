# Build log — TASK-7.17

## BUILD
- Added `superseded()`/`onSuperseded()` to the IndexedDB store (set only from `versionchange`) and stubs to the memory store.
- deck-run: on a failed answer save with the store superseded, log and return (no feedback, no endAfter).
- StorageGate: superseded notice (Q-2 wording) via useSyncExternalStore (a setState-in-effect version failed the react-hooks lint rule); focus moves to its h1; Reload calls `UpdateNoticeContext.reload`.
- Tests: SPEC-01 in `src/storage/progress-store.test.ts`; SPEC-02/03/04 in `src/ui/deck-superseded.acceptance.test.tsx`; SPEC-05 sweep state appended (25 added lines, no other diff in the file).
- Checked SPEC-02 fails with the deck-run guard removed (feedback shown), then restored.
- Commands:
  - `npm run format`, `npm run lint` — clean; `npm run typecheck` — clean.
  - `npm test` — 191 files, 850 tests passed (coverage on).
  - `npm run build` — ok.
  - `npx playwright test e2e/layout-sweep.spec.ts -g "Basic drill, updated in another window"` — 6/6 projects passed.
  - Fit at 375x667 (temp measuring spec, deleted): notice content bottom 284.9 px vs 667 px client height in Chromium and WebKit, about 382 px headroom (need 32 px or more).
  - `npx playwright test e2e/update.spec.ts e2e/deck-*.spec.ts` — 14 passed.
  - `npx playwright test` (full) — 598 passed, 68 skipped.
