# Changes — TASK-6.7

- `src/ui/TierGrid.tsx` — optional `compact` prop adds class `chart-grid-tiers-compact` (SPEC-05).
- `src/ui/BasicDrill.tsx` — `BasicCardView` hides the hole cards once answered and renders `<TierGrid highlight={card.hand} compact />` right after the Feedback section (SPEC-01, SPEC-02).
- `src/ui/app.css` — compact tier-grid rules: 8 px text/8 px lines two-line cells below 560 px; 12 px text, 13 px rows, one-line cells from 560 px (Q-1 A).
- `src/ui/BasicDrill.tiers.acceptance.test.tsx` — new acceptance tests SPEC-01..04.
- `src/ui/TierGrid.test.tsx` — new unit test "compact adds only the compact class" (SPEC-05).
- `src/ui/BasicDrill.feedback.test.tsx` — spec §10 re-pin: tier words counted in a clone without the grid table; "also OK" check still on the whole page.
- `e2e/layout-sweep.spec.ts` — one `SWEEP_STATES` entry appended (SPEC-06); existing states unchanged.
- `README.md` — Basic feedback tier grid paragraph; Tiers view notes `TierGrid` is shared (SPEC-09).

No new dependencies.
