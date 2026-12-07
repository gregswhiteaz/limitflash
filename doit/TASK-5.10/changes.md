# Changes — TASK-5.10

- `src/ui/AdvancedDrill.tsx` — `AdvancedCardView` adds the "Your action" answer group (buttons from `legalAnswers`, text from `ANSWER_NAMES`) with the picked mark (`aria-pressed`) and lock (`aria-disabled`); `AdvancedDrill` gains `card` test hook and `onAnswered`, grades with `gradeAdvanced`, builds the record with `buildAnswerRecord` (deck id `advanced-<seed>`, clock read in the click handler / mount effect) and hands over `{card, grade, record}` once; new `AdvancedAnswered` and `AdvancedCardViewProps` types.
- `src/ui/app.css` — `.advanced-answers` row of equal-width 44 px buttons and the picked-button mark.
- `src/ui/AdvancedDrill.answers.test.tsx` — acceptance (happy-dom): SPEC-01, SPEC-02, SPEC-03 (new).
- `src/ui/AdvancedDrill.answer-rules.test.tsx` — unit (happy-dom): SPEC-04 to SPEC-07 (new).
- `e2e/advanced-answers.spec.ts` — e2e: SPEC-08, fixture BB limpers and SB unopened buttons (new).
- `e2e/layout-sweep.spec.ts` — "Advanced drill card" also waits for its 3 answer buttons; new "Advanced drill answered" state (SPEC-09).
- `README.md` — Advanced drill answer-buttons paragraph (SPEC-10).

No new dependencies.
