# Changes — TASK-2.13

- `e2e/support/layout.ts` — new exported `checkScreens` (visit each screen, run a check, collect every failure into one error). `expectTouchTargetsOnScreens` now built on it; signature and messages unchanged.
- `e2e/support/axe.ts` — `expectNoAxeViolations` now returns the passed rule ids (message unchanged). New `ScannedScreen` and `expectNoAxeViolationsOnScreens` (checkScreens with axe, failures prefixed `axe on <label> (<href>):`).
- `e2e/layout-sweep.spec.ts` — additive only: header comment line, import of `expectNoAxeViolationsOnScreens`, spec-local `appVisit`, four new 375 x 667 tests (real-route axe scan, E02 registry guard, violating stub, stub table).
- `README.md` — "Screens and the layout sweep": route screens are axe-scanned in Chromium and WebKit as well as touch-checked.

No new dependencies.
