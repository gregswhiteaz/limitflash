# Changes — TASK-6.5

- `src/core/answer/answer.ts` — modified: pure `chartAnswerText(spot, cell)` ("Raise", "Raise (Call also OK)", BB limpers call → "Check").
- `src/core/answer/chart-answer-text.test.ts` — created: unit SPEC-06 (every drillable cell, worked examples, 91 also-OK texts).
- `src/ui/AdvancedDrill.tsx` — modified: passes "Your answer" / "Chart" lines to `Feedback`; reads the cell once for lines and reason.
- `src/ui/Feedback.tsx` — modified: lines `<dl>` rendered before the reason `<p>` (ids and `aria-describedby` unchanged).
- `src/ui/app.css` — modified: row layout puts the lines (order 1) then the reason (order 2) on full-width lines.
- `src/ui/AdvancedDrill.compare.test.tsx` — created: acceptance SPEC-01..SPEC-05 (happy-dom).
- `e2e/layout-sweep.spec.ts` — modified (locked, additive): `chartAnswerText` import, `longestChartAnswerText` and `openAnswerLinesFixture` helpers, new state "Advanced drill feedback with answer lines, longest line" (SPEC-07). No existing state, helper or check changed.
- `README.md` — modified: Advanced feedback paragraph describes the answer lines (SPEC-09).

No new dependencies.
