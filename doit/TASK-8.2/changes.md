# Changes — TASK-8.2

- `src/core/chart/chart-grid.ts` — `cellDetails(chart, spot, hand)` and `CellDetails`: chartAnswer for the cell plus tierOf (SPEC-01).
- `src/core/chart/chart-grid.test.ts` — SPEC-01 unit test (four AC values, all 47 spots × 169 hands vs the grid and the tiers TSV oracle, RangeError).
- `src/ui/ChartGrid.tsx` — opt-in selectable mode via `selected`/`onSelect`: `role="grid"`, roving tabindex (AA first), arrows/Home/End/Ctrl+Home/Ctrl+End, click/Enter/Space select, `aria-selected`. Without `onSelect` the markup is unchanged (D-1).
- `src/ui/ChartGrid.test.tsx` — SPEC-09: compact grid inert; key movement rules; moving never selects.
- `src/ui/Chart.tsx` — selected-hand state (kept across spot changes, Q-5), "Cell details" panel above the grid (Q-3/Q-4), grid keyed by spot so the tab stop restarts (A-4).
- `src/ui/Chart.details.acceptance.test.tsx` — new: SPEC-02..SPEC-07.
- `src/ui/app.css` — panel (4 reserved lines, A-3), selected inset ring and focus-visible outline (A-2).
- `e2e/support/layout.ts` — `CHART_CELL_EXEMPTION` (`table.chart-grid > tbody > tr > td`): the named Q-1 touch-target exemption.
- `e2e/layout-sweep.spec.ts` — additive only: state "Chart CO limpers with 22 details" (SPEC-08) appended to SWEEP_STATES, and probe "touch-target check exempts chart-grid body cells and nothing else" appended at the end.
- `README.md` — Chart paragraph: selecting a cell, the four details, keyboard keys, the touch-target exemption.

No new dependencies.
