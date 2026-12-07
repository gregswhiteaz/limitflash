# Changes — TASK-8.4

- `src/core/tier/tier.ts` — `TierCell`, `tierNumber(tier)` (premium 1 … trash 5) and `tierGrid(chart)` in `handClassAt` order (D-1).
- `src/core/tier/tier.test.ts` — SPEC-07 unit test `tierGrid gives each hand its tier and number in grid order`.
- `src/ui/ChartGrid.tsx` — exports `RANKS` and `GridHead` (the `<thead>`, markup unchanged); `onKeyDown` ignores Alt/Meta and every Ctrl key but Home/End (D-6, A-4).
- `src/ui/TierGrid.tsx` — new inert tier grid: caption "Tiers", `data-tier`, aria-hidden `.chart-tier` number, spoken "<hand> <Tier>", optional `highlight` (D-2).
- `src/ui/TierGrid.test.tsx` — new: SPEC-08.
- `src/ui/Chart.tsx` — `view` state, "Tiers" toggle (`aria-pressed`), tier legend and `<TierGrid/>`; Seat/Situation changes return to the spot view (Q-1, Q-3, A-1, A-5).
- `src/ui/Chart.tiers.acceptance.test.tsx` — new: SPEC-01..SPEC-06 (AC#1–6).
- `src/ui/app.css` — `--tier-*` tokens (second `:root` block), `td[data-tier]` backgrounds/text colours, `.tier-swatch` backgrounds (grouped with the cells), `.chart-tier`, `.chart-grid-tiers` font one step smaller at narrow widths (8 px at 320, for clip margin), `.chart-view-toggle` (44 × 44 min), `.tier-legend`, `.tier-swatch` size and border (A-6).
- `e2e/layout-sweep.spec.ts` — additive only: appended state "Chart Tiers view" (SPEC-09). 0 removed lines.
- `README.md` — Chart: the Tiers view, legend, colours, number and spoken name, return to spot grid; the Alt/Cmd/Ctrl key rule.

No new dependencies.
