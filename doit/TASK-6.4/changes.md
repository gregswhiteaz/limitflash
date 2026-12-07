# Changes — TASK-6.4

- `src/ui/ChartGrid.tsx` — optional `highlight` (cell gets `data-highlight="true"` and ", your hand" in its spoken text) and `compact` (adds class `chart-grid-compact`) props; the Chart screen is unchanged.
- `src/ui/AdvancedDrill.tsx` — `hidden={answered}` on the hole cards and action line; `AdvancedFeedback` renders `<ChartGrid spot highlight={hand} compact />` as the sibling after the Feedback section.
- `src/ui/app.css` — `.hole-cards[hidden]` rule (A-4), highlight outline (A-3), compact grid rules (A-2); `.chart-grid-compact .chart-hand` reuses the `.visually-hidden` rule.
- `src/ui/AdvancedDrill.chart.acceptance.test.tsx` — new acceptance tests SPEC-01..05.
- `src/ui/ChartGrid.test.tsx` — new unit test SPEC-06.
- `e2e/layout-sweep.spec.ts` — additive: one `SWEEP_STATES` entry appended (SPEC-07); `ChartGrid` imported dynamically inside the entry so nothing else in the file changes.
- `README.md` — Advanced feedback paragraph (hidden hole cards/line, compact grid, "your hand") and Chart paragraph (`ChartGrid` shared with the feedback).

No new dependencies.
