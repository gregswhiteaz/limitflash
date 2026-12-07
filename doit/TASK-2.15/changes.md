# Changes — TASK-2.15

- `src/ui/app.css` — modified: one `:root` token block (TLH palette, ink, grade, action, tier tokens, `color-scheme: dark`); body background/text; new `a`, `button, select`, `button:disabled` rules; every colour through `var(--…)`; felt/rail table, seats, swatch, mastery rule restyled; explicit `height: 44px` on `.chart-picker select` (WebKit ignores min-height on a styled select).
- `src/ui/DeckChart.tsx` — modified: gridlines `var(--border)`, line and dots `var(--chart-line)` (Q-3).
- `src/ui/palette.acceptance.test.tsx` — created: SPEC-01, 03, 04, 05, 06, 07.
- `src/ui/__snapshots__/home.html` — created: approved Home file snapshot (SPEC-03), user visual approval pending.
- `.prettierignore` — modified: ignore the generated Home snapshot.
- `src/ui/Feedback.grades.test.tsx` — re-pin 1 (TASK-6.2): badge backgrounds are `var(--grade-*)`, plus token hex assertion.
- `src/ui/AdvancedDrill.chart.acceptance.test.tsx` — re-pin 2 (TASK-6.4/1.17): highlight outline `var(--ink-dark)`, plus token hex assertion.
- `tests/privacy/privacy-build.acceptance.test.ts` — appended one `it` (SPEC-08 font scan).
- `e2e/smoke.spec.ts` — appended one test (SPEC-02 computed body styles, no font request).
- `README.md` — new "Look and feel" section (SPEC-10).

No new dependencies.
