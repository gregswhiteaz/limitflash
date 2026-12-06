# TASK-2.7 changes

- `src/core/record/answer-record.ts` — added `GRADE_LEVELS`, `ANSWER_RECORD_KEYS` and the pure `isAnswerRecord` check (AC#9).
- `src/core/record/is-answer-record.test.ts` — new unit test for `isAnswerRecord` (SPEC-10).
- `src/core/settings/settings.ts` — new pure module: `Settings`, `DEFAULT_SETTINGS`, `parseSettings` (D-7).
- `src/core/settings/settings.test.ts` — new unit test for `parseSettings` (SPEC-11).
- `src/storage/progress-store.ts` — `ProgressStore` gains `ready()` and `clearProgress(keepSettings)`; `PROGRESS_STORES` constant; `completed()` accepts a transaction without a request.
- `src/storage/memory-store.ts` — new in-memory `ProgressStore` (REQ-043.5).
- `src/storage/app-storage.ts` — new `loadProgress`, `createAppStorage`, `appStorage()` (launch load, fallback, Retry, confirmed Reset).
- `src/storage/app-storage.acceptance.test.ts` — new acceptance tests SPEC-06, SPEC-08, SPEC-09.
- `src/storage/app-storage.test.ts` — new unit tests SPEC-12, SPEC-13, SPEC-14.
- `src/ui/StorageGate.tsx` — new gate component: loading, message, confirmation and notice states.
- `src/ui/StorageGate.test.tsx` — new acceptance tests SPEC-01..05, SPEC-07, SPEC-19.
- `src/main.tsx` — renders `<StorageGate><App /></StorageGate>`.
- `src/ui/app.css` — `.storage-notice` and `.storage-actions` styles.
- `e2e/support/storage-faults.ts` — new e2e helpers `withoutIndexedDB` and `seedUnreadableProgress`.
- `e2e/storage-failure.spec.ts` — the one new e2e journey (SPEC-15).
- `e2e/layout-sweep.spec.ts` — append-only: one import line and four `SWEEP_STATES` entries (SPEC-16); no existing line changed.
- `README.md` — "Storage" section paragraph on the two messages, Retry, Reset and the in-memory store (SPEC-18).

No new dependency.
