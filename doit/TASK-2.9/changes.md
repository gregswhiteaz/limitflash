# TASK-2.9 changes

- `src/ui/routes.ts` — modified: added `ACTIVITIES` (the seven REQ-010.1 activities in Home order), `ActivityId` and `routeTableErrors(routes)` (unknown activity, wrong label/order, duplicate id, duplicate path). Existing exports unchanged.
- `src/ui/stub-routes.tsx` — created: test-only `SEVEN_STUB_ROUTES`, one `<label> stub screen` per activity. Not imported by production code.
- `src/ui/route-table.test.ts` — created: SPEC-03 and SPEC-04 acceptance tests.
- `src/ui/Home.activities.test.tsx` — created: SPEC-01 (all 128 subsets) and SPEC-02 (seven round trips) happy-dom acceptance tests.
- `e2e/support/home-fixture.ts` — created: `homeFixtureHtml(routes)`, the standalone server-rendered Home page with app.css inline (D-1).
- `e2e/support/layout.ts` — modified: added `expectInView` (cut-off / clipped-content check at each sweep width).
- `e2e/layout-sweep.spec.ts` — modified (locked, append-only per D-5/Q-1): optional `check` hook on `SweepState`, the "Home with seven stub activities" state, and the in-view probe. No line removed.
- `README.md` — modified: "Screens and the layout sweep" describes `ACTIVITIES`, `routeTableErrors` and the test-only stub screens.
- `src/core/chart/full-ring.ts` — modified (not in spec's file list): the two JSON imports gained `with { type: 'json' }`. Needed because the Playwright spec now imports `src/ui` code (stub-routes -> routes -> BasicDrill -> core -> full-ring), and Node ESM refuses JSON imports without the attribute ("needs an import attribute of type: json"). No behaviour change; Vite, Vitest and tsc accept it.

No new dependencies.
