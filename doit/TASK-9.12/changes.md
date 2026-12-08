# Changes — TASK-9.12

- `src/storage/app-storage.ts` — `AppStorage.resetProgress()`: `clearProgress(true)` on `current()`; logs "Progress could not be reset" and re-throws on failure (no store switch, D-5); resolves `null` without loading when the store is superseded; otherwise `load()`.
- `src/ui/StorageGate.tsx` — exported `ResetProgressContext` (provided in the loaded and unavailable views), a generation `key` on `StoredProgressProvider` that remounts the session providers after a reset (A-1), and the exported `ResetConfirmation` (the TASK-2.7 confirmation markup, same DOM; optional `resetRef` and a `children` slot for the failure line). The gate's own confirm view now renders it.
- `src/ui/Settings.tsx` — "Reset progress" button (only inside a gate), in-place confirmation, focus to the heading and back to the button on Cancel, busy + ref guard against a double tap, `role="alert"` failure line with focus on Reset, Home (`#/`) after success.
- `src/storage/reset-progress.test.ts` (new) — SPEC-08 unit test.
- `src/ui/Settings.reset.acceptance.test.tsx` (new) — SPEC-01 to SPEC-06 and SPEC-09.
- `src/ui/Settings.acceptance.test.tsx` — locked TASK-10.2 test re-pinned at lines 155 and 165 (Q-3: buttons are exactly ['Reset progress']).
- `src/ui/Settings.timer.acceptance.test.tsx` — locked TASK-10.3 test re-pinned at lines 101 and 111 (Q-3).
- `e2e/progress-reset.spec.ts` (new) — SPEC-07 e2e journey (reset survives a restart).
- `e2e/layout-sweep.spec.ts` — two appended `SWEEP_STATES` entries, "Settings, Reset progress confirmation" and "Settings, reset failed" (SPEC-10); existing entries unchanged.
- `README.md` — Settings paragraph on Reset progress (SPEC-12).
- `doit/TASK-9.12/changes.md`, `doit/TASK-9.12/build-log.md` — this record and the build log.

No new dependencies. `src/ui/app.css` was not needed.
