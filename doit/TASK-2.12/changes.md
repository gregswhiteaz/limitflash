# Changes — TASK-2.12

- `e2e/support/layout.ts` — `expectTouchTargets` now returns the number of targets it measured (selector, exemption, tolerance and message unchanged). New `SweepScreen`, `MeasuredScreen`, `routeScreens` (Home then each route-table entry in table order) and `expectTouchTargetsOnScreens` (visits every screen, collects all failures into one error).
- `e2e/layout-sweep.spec.ts` — additive only: header comment line; new `SWEEP_STATES` entry "Advanced drill BB limpers card, Check and Raise"; four new 375 x 667 tests (route-table touch test on real `ROUTES`, 40 x 40 stub failure test, stub-table visit test, AC#4 registry guard).
- `README.md` — "Screens and the layout sweep": route screens are touch-checked automatically.

No new dependencies.
