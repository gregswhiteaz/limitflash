# Changes — TASK-6.9

- `src/ui/app.css` — `@keyframes lf-fade-in` and a `prefers-reduced-motion: no-preference` block that fades `.hole-cards > li` and `.feedback` over `--motion-duration: 150ms` (D-1, D-2).
- `e2e/support/layout.ts` — `MOTION_ALLOWED`, `MAX_MOTION_MS`, `finishAnimations` and `expectOnlyDrillMotion` (SPEC-03, SPEC-04).
- `e2e/support/axe.ts` — `expectNoAxeViolations` waits for running animations before `analyze()` (A-3).
- `e2e/layout-sweep.spec.ts` — motion check in the shared sweep loop; the drill-flow motion test (SPEC-01, SPEC-02) and the motion-check probe (SPEC-04).
- `README.md` — "Look and feel": the motion and reduced-motion rule (SPEC-06).
- `doit/TASK-6.9/changes.md`, `doit/TASK-6.9/build-log.md` — build records.

No new dependencies.
