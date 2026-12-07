# Changes — TASK-6.3

- `src/core/reason/reason.ts` — created: pure `handWords` and `advancedReason` (situation contexts D-2, action words D-3).
- `src/core/reason/reason.test.ts` — created: acceptance SPEC-01..SPEC-04.
- `src/core/reason/reason-rules.test.ts` — created: unit SPEC-05, SPEC-06.
- `src/ui/Feedback.tsx` — modified: optional `reason` prop, `p.feedback-reason[data-part="reason"]` after the grade, Continue's `aria-describedby` grade → reason → lines.
- `src/ui/Feedback.test.tsx` — modified: one added unit test (SPEC-09); existing tests unchanged.
- `src/ui/AdvancedDrill.tsx` — modified: table diagram hidden once answered (D-1); reason from `advancedReason` + `readCell` passed to `Feedback`.
- `src/ui/AdvancedDrill.reason.test.tsx` — created: acceptance SPEC-07, SPEC-08 (happy-dom).
- `src/ui/app.css` — modified: `.feedback-reason` and its row-layout placement on its own line.
- `e2e/layout-sweep.spec.ts` — modified (locked, additive): new state "Advanced drill feedback with reason, longest line" with `longestReason` and `openReasonFixture` helpers (SPEC-10). No existing state, helper or check changed.
- `README.md` — modified: Advanced feedback paragraph describes the reason sentence and the hidden table (SPEC-12).

No new dependencies.
