# Changes — TASK-3.7

- `src/core/lesson/lessons.ts` — modified: `example` action-example helper; lessons 4 "Behind limpers" and 5 "Facing a raise" as data (§5 text, word counts 86/71/73/116 and 77/86/94/110); `LESSONS` now lists five lessons.
- `src/core/lesson/practice.ts` — modified: `LESSON_PRACTICE_SITUATIONS` gains `4: ['limpers']` and `5: ['raise', 'raise-and-calls']`.
- `src/ui/advanced-fixtures.ts` — modified (test-only): `LessonFixtureId` and `LESSON_FIXTURES` (SB unopened Q8s, BTN limpers with three limpers, SB limpers KQo, BTN raise-and-calls AQs) for the layout sweep.
- `src/core/lesson/lessons-4-5.content.test.ts` — created: SPEC-02 acceptance test.
- `src/core/lesson/limpers-raise-practice.test.ts` — created: SPEC-03 and SPEC-04 property tests (1,000 runs each) and SPEC-09 unit test.
- `src/ui/Learn.limpers-raise-practice.test.tsx` — created: SPEC-01, SPEC-05, SPEC-06 acceptance tests.
- `e2e/lesson-facing-raise.spec.ts` — created: SPEC-07 e2e journey (lesson 5 on a fresh profile).
- `e2e/layout-sweep.spec.ts` — modified (unlocked, Q-3): `openLessonAdvancedFeedbackFixture` now calls the new `openLessonFeedbackFixture`, which renders the real `AdvancedFeedback` (SB unopened Q8s) with an exact feedback-lines check; `longestReasonIn` helper; import `ADVANCED_FIXTURES` → `LESSON_FIXTURES`, plus `AdvancedFeedback`, `Situation`, `ANSWER_NAMES`, `legalAnswers`, `Answer`; 5 SWEEP_STATES appended (SPEC-08).
- `src/ui/Learn.test.tsx` — modified (unlocked re-pin): both lesson lists are the five lessons.
- `src/ui/Learn.advanced-practice.test.tsx` — modified (unlocked re-pin): lesson list is the five lessons.
- `src/ui/Learn.practice.test.tsx` — modified (unlocked re-pin): the "no Start practice" fake lesson is lesson 6 "Re-raises".
- `src/core/lesson/advanced-practice.test.ts` — modified (unlocked re-pin): the `hasPractice` false case is lesson 6 "Re-raises".
- `README.md` — modified: Lessons section names five lessons, describes lesson 4–5 practice and names `lessons-4-5.content.test.ts`.

No new dependencies.
