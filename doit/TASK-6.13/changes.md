# Changes — TASK-6.13

- `src/ui/app.css` — new `@media (max-width: 559px)` rule for `.chart-grid.chart-grid-tiers-compact td[data-highlight]`: `padding: 5px 0`, no outline, two 3 px inset `--ink-dark` bars above and below the text (Q-1 A). The base highlight rule is unchanged.
- `e2e/layout-sweep.spec.ts` — Q-1 re-pin of the TASK-6.7 entry's outline loop (bars and no outline below 560 px, ring kept from 560 px, other cells also checked for `box-shadow: none`; no assertion dropped), plus one appended `SWEEP_STATES` entry "Basic drill feedback tier grid, hand label clear of the marker" (SPEC-01, SPEC-02).
- `README.md` — the Basic feedback grid sentence: bars below 560 px, outline from 560 px.

No new dependencies.
