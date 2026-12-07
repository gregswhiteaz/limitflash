## BUILD (TASK-8.2)
- Added `cellDetails` (chart-grid.ts), opt-in selectable `ChartGrid` (roving-tabindex grid), details panel in `Chart`, CSS, Q-1 exemption in `expectTouchTargets`, one appended sweep state + one appended probe, README.
- Locked tests untouched: `Chart.acceptance.test.tsx`, `AdvancedDrill.chart.acceptance.test.tsx` pass unchanged; `layout-sweep.spec.ts` diff has 0 removed lines.
- First e2e run: new state failed the A-3 shift check (128 px) because focusing 22 scrolled the page; switched to page-relative top (rect.top + scrollY). Mutation check: with the panel's `min-height` removed the check fails (72 px shift); restored.
- `npm run lint` pass; `npm run typecheck` pass; `npm test` 144 files / 653 tests pass (coverage thresholds met), wall 15.5 s.
- `npx playwright test` 416 passed, 26 skipped, 0 failed, wall 62.0 s.
- `npm run format` run.
- Scope: 10 files (budget 10); about 617 changed lines vs budget 520 (warn band; the new acceptance test file is 241 lines).
