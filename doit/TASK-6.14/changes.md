# Changes — TASK-6.14

- `src/ui/app.css` — Basic compact highlight rule (bars, `padding: 5px 0`) moved out of `@media (max-width: 559px)` so it applies at every width; Advanced compact highlight cell gets `padding: 5px 0`; Advanced grid space reclaimed (`.feedback:has(+ .chart-grid-compact)` gap 6px, grid `margin-top: 0`, caption `margin-bottom: 0; line-height: 16px`); below-560 px comment reworded to describe the gap rules only.
- `e2e/layout-sweep.spec.ts` — `markerAt` helper; two appended entries (SPEC-01..03); Q-1 re-pins of the TASK-6.7 and TASK-6.13 entries from the ring to the bars from 560 px (no assertion dropped); the TASK-6.13 entry's inline marker evaluate replaced by `markerAt`.
- `README.md` — Basic marker sentences now say bars at every width.

No new dependencies.
