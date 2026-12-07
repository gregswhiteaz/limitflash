# Changes — TASK-3.8

- `src/core/lesson/lessons.ts` — modified: lessons 6 "Re-raises" (`RE_RAISES`) and 7 "Playing the blinds" (`PLAYING_THE_BLINDS`) as data, text verbatim from spec §5; `LESSONS` now lists all 7.
- `src/core/lesson/practice.ts` — modified: `LESSON_PRACTICE_SITUATIONS` entries 6 and 7.
- `src/ui/advanced-fixtures.ts` — modified (test-only): 3 new `LESSON_FIXTURES` (BB re-raise JJ, SB blind-defence-early AKo, SB blind-defence KQs).
- `src/core/lesson/lessons-6-7.content.test.ts` — created: SPEC-02 content test.
- `src/core/lesson/reraise-blinds-practice.test.ts` — created: SPEC-03, SPEC-04 (1,000-run properties), SPEC-09.
- `src/ui/Learn.reraise-blinds-practice.test.tsx` — created: SPEC-01, SPEC-05, SPEC-06.
- `e2e/lesson-blinds.spec.ts` — created: SPEC-07 e2e journey (lesson 7 on a fresh profile, IndexedDB read).
- `e2e/layout-sweep.spec.ts` — modified (locked, Q-2): 6 states appended after the TASK-3.7 entries (SPEC-08); nothing else changed.
- `src/ui/Learn.test.tsx` — modified (locked re-pin, Q-2): both lesson lists now 7 entries.
- `src/ui/Learn.advanced-practice.test.tsx` — modified (locked re-pin, Q-2): lesson list now 7 entries.
- `src/ui/Learn.limpers-raise-practice.test.tsx` — modified (locked re-pin, Q-2): lesson list now 7 entries; test name unchanged.
- `src/ui/Learn.practice.test.tsx` — modified (locked re-pin, Q-2): fake no-practice lesson 6 -> lesson 99 "No practice".
- `src/core/lesson/advanced-practice.test.ts` — modified (locked re-pin, Q-2): lesson6 -> lesson99.
- `src/core/lesson/limpers-raise-practice.test.ts` — modified (locked re-pin, Q-2): lesson6 -> lesson99 (Prettier wrapped the object).
- `README.md` — modified: Lessons section names all 7 lessons, describes lesson 6/7 practice, lists `lessons-6-7.content.test.ts`.

No new dependencies.
