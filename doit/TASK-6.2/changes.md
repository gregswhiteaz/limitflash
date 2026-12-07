# Changes — TASK-6.2

- `src/ui/Feedback.tsx` — modified: grade badge (`data-grade`, inline-SVG `GradeIcon` with `role="img"` and `aria-label` Tick/Tilde/Cross, no text node), exported `GRADE_ICONS`, `layout?: 'stacked' | 'row'` prop, no `<dl>` and Continue described by the grade only when `lines` is empty.
- `src/ui/AdvancedDrill.tsx` — modified: one seeded stream per screen open, grade kept for render, row `Feedback` below the answered card, Continue deals the next card with `dealLevelCard` in the event handler, answer timer restarts per card.
- `src/ui/app.css` — modified: header comment; grade badge pill, three grade colours (#2f6fe0, #9a5b00, #a3151c), `.grade-icon`, `.feedback-row` layout.
- `src/ui/AdvancedDrill.feedback.test.tsx` — created: acceptance SPEC-01, SPEC-02, SPEC-03, SPEC-06, SPEC-07.
- `src/ui/Feedback.grades.test.tsx` — created: acceptance SPEC-04, SPEC-05.
- `src/ui/Feedback.test.tsx` — modified: unit SPEC-08 added.
- `src/ui/AdvancedDrill.answer-rules.test.tsx` — modified: unit SPEC-10 added.
- `e2e/layout-sweep.spec.ts` — modified (additive): "Advanced drill answered" waits for the status and Continue; new state "Advanced drill feedback, longest line" with `openFeedbackFixture` and `checkFeedbackGrades` (SPEC-09).
- `README.md` — modified: grade badge colours/icons and Advanced feedback with Continue (SPEC-12).

No new dependencies.
