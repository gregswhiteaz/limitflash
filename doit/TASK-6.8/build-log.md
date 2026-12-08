## BUILD (TASK-6.8)
- Added `TIME_OUT_GRADE` and `TIME_UP_TEXT`; widened `pick` in `BasicCardView`, `AdvancedCardView`, `AdvancedFeedback` to accept `TIME_OUT_ANSWER` ("Time's up" in the existing answer line, Q-1). No deck/stream wiring (Q-2, A-1).
- New `src/ui/time-out-feedback.acceptance.test.tsx` (5 tests, records built via `buildAnswerRecord({ answer: null })`).
- README paragraph in the feedback section.
- `npx vitest run src/ui/time-out-feedback`: 5 passed.
- `npm run format`: ok. `npm run lint`: 0 warnings. `npm run typecheck`: ok. `npm test`: 188 files, 838 tests passed, coverage thresholds held.
