# Changes — TASK-8.3

- `src/core/chart/chart.ts` — `ChartSpot.justification`; `parseChart` records `spot <seat> <situation> needs a justification text` for a missing, non-string or blank text; new `spotJustification(chart, spot)` via `spotIndex`, RangeError for an absent spot (D-1).
- `src/core/chart/chart.test.ts` — SPEC-04 unit test (missing / '' / '  ' / 5 rejected, lookup on a synthetic chart, all 52 bundled spots vs raw JSON, RangeError).
- `src/ui/Chart.tsx` — `section.chart-justification` with h2 "Why this range" (Q-1) and one `<p>` right after the grid (D-2, A-1, A-2).
- `src/ui/Chart.justification.acceptance.test.tsx` — new: SPEC-01..SPEC-03.
- `src/ui/app.css` — `.chart-justification` 16 px top margin, normal line height (A-3).
- `e2e/layout-sweep.spec.ts` — additive only: two imports, `LONGEST_JUSTIFICATION_SPOT` constant, and the appended state "Chart justification longest text" (SPEC-05). 0 removed lines.
- `README.md` — Chart: the justification under the grid, its heading, and that it changes with the spot.

No new dependencies.
