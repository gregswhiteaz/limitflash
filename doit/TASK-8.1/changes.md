# Changes — TASK-8.1

- `src/core/chart/chart-grid.ts` — new, pure: `ANSWER_LETTERS`, `GridCell`, `chartGrid`, `situationsFor`, `switchSeat`, `FIRST_CHART_SPOT`.
- `src/core/chart/chart-grid.test.ts` — new unit tests: SPEC-03 (seat switch, per-seat situations, 47 pickable) and SPEC-11 (every cell of every drillable spot against `full-ring.expected.tsv`, BB limpers 88, absent spot RangeError).
- `src/ui/ChartGrid.tsx` — new shared 13×13 `<table>` for one spot (caption, rank headers, letter + borderline `*`, visually hidden spoken action).
- `src/ui/Chart.tsx` — new Chart screen: h1, Seat and Situation selects, legend, `ChartGrid`.
- `src/ui/Chart.acceptance.test.tsx` — new acceptance tests SPEC-01, 02, 04–09.
- `src/ui/routes.ts` — `chart` route entry (order 5).
- `src/ui/app.css` — `--action-raise/call/fold` tokens in `:root`; picker, legend and grid rules; header comment mentions the tokens.
- `README.md` — Chart screen paragraph under "Screens and the layout sweep".
- `e2e/layout-sweep.spec.ts` — SPEC-10: one appended `SWEEP_STATES` entry "Chart CO limpers" (additive only).
- `e2e/smoke.spec.ts` — re-pin (locked TASK-5.8, unlocked for this): Home control counts 3→4, link texts append 'Chart'.
- `src/ui/AdvancedDrill.test.tsx` — re-pin (locked TASK-5.8): append `['Chart', '#/chart']`; drop 'chart' from the stub filter so Chart is not listed twice.
- `src/ui/deck-resume.acceptance.test.tsx` — re-pin (locked TASK-7.6): append 'Chart' to the activity links.
- `src/ui/Learn.test.tsx` — re-pin (locked TASK-3.1): append `['Chart', '#/chart']` to both Home lists.
- `src/ui/BasicDrill.test.tsx` — re-pin (locked TASK-4.1/6.1): append `['Chart', '#/chart']` and `{ id: 'chart', path: '/chart', order: 5 }`.
- `src/ui/App.test.tsx` — re-pin (unlocked): Chart `<li>` appended to the markup, title adds "and Chart".
- `src/ui/deck-drill.test.tsx` — re-pin (unlocked): Home link count 3→4.
- `doit/TASK-8.1/changes.md` — this list.
- `doit/TASK-8.1/build-log.md` — build log.

No new dependencies.
