# Changes — TASK-1.17

- `src/ui/app.css` — compact feedback grid: margin-top 8px → 4px, caption margin-bottom 4px → 2px, th/td line-height 14px → 13px; comment says 13 px rows (SPEC-02).
- `e2e/layout-sweep.spec.ts` — additive spare check in the TASK-6.4 chart-grid state: `#app-root` bottom ≤ 659 at 375×667 (SPEC-01).
- `src/ui/AdvancedDrill.levels.test.tsx` — A-2 comment and bare `}, 30_000);` closer on the 50-card loop test; no assertion changed (SPEC-04).
- `README.md` — "14 px rows" → "13 px rows" (SPEC-06).

No new dependencies.
