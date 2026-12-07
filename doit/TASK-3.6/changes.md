# Changes — TASK-3.6

- `src/core/lesson/lesson.ts` — modified: `SeatReference` part (`{ kind: 'seat', seat }`) rendered by `partText` as `seatLabel(seat)`; `isChartExample` now explicit (tier/action only).
- `src/core/lesson/lessons.ts` — modified: lessons 2 "Position and seat groups" and 3 "Folded to you" as data (§5 text); `LESSONS = [HAND_TIERS, POSITION, FOLDED_TO_YOU]`.
- `src/core/lesson/practice.ts` — modified: `LESSON_PRACTICE_SITUATIONS`, `practiceSituations`, `hasPractice`, `dealAdvancedPractice` (redraw on repeated cardKey; RangeError on a scope with < 5 cards).
- `src/ui/LessonPractice.tsx` — modified: mode-aware (Basic for lesson 1 unchanged, Advanced for lessons 2–3) with a shared `useLessonRun` hook (position, timing, serial saves, tick, onDone once); `advancedCards` test hook; RangeError for a lesson with no practice.
- `src/ui/AdvancedDrill.tsx` — modified: `heading` prop on `AdvancedCardView` (default 'Advanced drill', null = no h1); extracted exported `AdvancedFeedback`, used by the drill and the lesson.
- `src/ui/Learn.tsx` — modified: Start practice shown when `hasPractice(lesson)`.
- `src/core/lesson/lesson-seat.test.ts` — created: SPEC-09 unit test.
- `src/core/lesson/lessons-2-3.content.test.ts` — created: SPEC-02 acceptance test.
- `src/core/lesson/advanced-practice.test.ts` — created: SPEC-03 property test (2 × 1,000 runs) and SPEC-10 unit test.
- `src/ui/Learn.advanced-practice.test.tsx` — created: SPEC-01, SPEC-04, SPEC-05, SPEC-11 acceptance tests.
- `e2e/lesson-advanced-practice.spec.ts` — created: SPEC-06 e2e journey.
- `e2e/layout-sweep.spec.ts` — modified (unlocked, additive): new imports, helpers and 4 SWEEP_STATES entries (SPEC-07).
- `src/ui/Learn.test.tsx` — modified (unlocked re-pin): lesson list at :101 and :124 is now the three lessons.
- `src/ui/Learn.practice.test.tsx` — modified (unlocked re-pin): the "no Start practice" fake lesson is now lesson 4 "Behind limpers".
- `README.md` — modified: Lessons section names the three lessons, describes the Advanced practice of lessons 2–3 and the seat reference.

No new dependencies.
