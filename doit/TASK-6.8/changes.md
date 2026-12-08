# Changes — TASK-6.8

- `src/core/record/answer-record.ts` — export `TIME_OUT_GRADE` (Wrong, not Major); `buildAnswerRecord` uses it for a time-out (D-2).
- `src/ui/Feedback.tsx` — export `TIME_UP_TEXT = "Time's up"`.
- `src/ui/BasicDrill.tsx` — `BasicCardView.pick` accepts `TIME_OUT_ANSWER`; shows `TIME_OUT_GRADE` and "Your pick: Time's up".
- `src/ui/AdvancedDrill.tsx` — `AdvancedCardView.pick` and `AdvancedFeedback.pick` accept `TIME_OUT_ANSWER`; "Your answer: Time's up", no button pressed.
- `src/ui/time-out-feedback.acceptance.test.tsx` — new tests for SPEC-01, 02, 03, 04, 06.
- `README.md` — feedback section paragraph on the timed-out feedback (SPEC-07).

No new dependency.
