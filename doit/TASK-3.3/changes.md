# Changes — TASK-3.3

- `src/core/lesson/tick.ts` — created: `LessonTick`, `isLessonTick`, `lessonTicksFrom` (pure validation of stored ticks).
- `src/core/lesson/tick.test.ts` — created: SPEC-07 unit test.
- `src/storage/store-lesson-tick.ts` — created: `storeLessonTick` (keeps the first completion, else puts a new tick).
- `src/storage/store-lesson-tick.test.ts` — created: SPEC-06 unit test.
- `src/ui/lesson-ticks.tsx` — created: `LessonTicksContext` and `LessonTicksProvider` (session ticks seeded from the launch load).
- `src/ui/StorageGate.tsx` — modified: wraps children in `LessonTicksProvider` in the 'loaded' and 'unavailable' branches.
- `src/ui/LessonPractice.tsx` — modified: on the 5th answer, chains the tick write after the answer save, then adds the tick to the context (logs a failed write).
- `src/ui/Learn.tsx` — modified: tick + "Completed" per completed lesson (aria-describedby), "<title> completed" status line after the 5th Continue, `seed` test hook.
- `src/ui/app.css` — modified: lesson list row layout, `.lesson-tick`, `.lesson-completed`.
- `src/ui/Learn.ticks.test.tsx` — created: SPEC-02, SPEC-03, SPEC-04, SPEC-05, SPEC-08 acceptance tests.
- `e2e/lesson-tick.spec.ts` — created: SPEC-01 e2e journey (finish practice, tick, restart on same profile).
- `e2e/layout-sweep.spec.ts` — modified (unlocked, additive only): new state "Learn, lesson 1 completed" (SPEC-09).
- `README.md` — modified: "Lessons" section documents completion and ticks (SPEC-11).

No new dependencies.
