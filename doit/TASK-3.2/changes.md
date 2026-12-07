# Changes — TASK-3.2

- `src/core/lesson/practice.ts` — created: `PRACTICE_CARD_COUNT`, `hasBasicPractice`, `dealBasicPractice` (partial Fisher–Yates, 5 distinct classes).
- `src/core/lesson/practice.test.ts` — created: SPEC-02, SPEC-03.
- `src/storage/store-answer.ts` — created: `storeAnswer` (append record, schedule read-modify-write, invalid stored schedule rescheduled and logged).
- `src/storage/store-answer.test.ts` — created: SPEC-07, SPEC-08 (memory store and fake-indexeddb).
- `src/ui/BasicDrill.tsx` — modified: extracted and exported `BasicCardView`; `BasicDrill` DOM unchanged.
- `src/ui/LessonPractice.tsx` — created: practice runner (5 cards, "n / 5" count, background chained saves, onDone once).
- `src/ui/LessonPractice.test.tsx` — created: SPEC-04, SPEC-05, SPEC-06, SPEC-09, SPEC-10.
- `src/ui/Learn.tsx` — modified: "Start practice" on lesson 1's last page, practice mode, `store` test hook.
- `src/ui/Learn.practice.test.tsx` — created: SPEC-01, SPEC-11.
- `e2e/layout-sweep.spec.ts` — modified (unlocked, additive only): `BasicCardView` import, `openPracticeReasonFixture`, states "Hand tiers practice card" and "Hand tiers practice feedback, longest reason", and a "Start practice" visibility expect in "Hand tiers last page" (SPEC-12).
- `README.md` — modified: "Lessons" section describes the practice (SPEC-14).

No new dependencies.
