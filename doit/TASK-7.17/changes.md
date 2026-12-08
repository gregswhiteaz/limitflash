# Changes — TASK-7.17

- `src/storage/progress-store.ts` — `ProgressStore` gains `superseded()` and `onSuperseded(listener)`; the `versionchange` callback sets the sticky flag and calls the listeners once; `close()` never sets it (SPEC-01, A-1).
- `src/storage/memory-store.ts` — never-superseded stubs: `superseded()` is false, `onSuperseded` returns a no-op unsubscribe (A-2).
- `src/ui/deck-run.ts` — the answer's save-failure branch returns without feedback when `store.superseded()` (SPEC-02, D-1).
- `src/ui/StorageGate.tsx` — while loaded or unavailable, subscribes to the current store's supersede (useSyncExternalStore) and then renders only the Q-2 notice with a focused h1 and a Reload button wired to `UpdateNoticeContext.reload` (SPEC-03, A-3, A-5).
- `src/storage/progress-store.test.ts` — SPEC-01 unit test; `withDb` takes an optional version.
- `src/ui/deck-superseded.acceptance.test.tsx` — new: SPEC-02, SPEC-03, SPEC-04 over fake-indexeddb.
- `e2e/layout-sweep.spec.ts` — one appended `SWEEP_STATES` entry, "Basic drill, updated in another window" (SPEC-05, Q-3); existing entries unchanged.
- `doit/TASK-7.17/changes.md`, `doit/TASK-7.17/build-log.md` — build records.

No new dependencies.
