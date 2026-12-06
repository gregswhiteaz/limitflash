# TASK-3.1 changes

- `src/core/lesson/lesson.ts` — new pure module: lesson types, `LESSON_TITLES`, reference rendering (`partText`, `paragraphText`, `pageText`), `pageWordCount`, `chartExamples`, `lessonsInOrder`, `lessonProblems` (content check) and `freeTextProblems` (D-4 rule).
- `src/core/lesson/lessons.ts` — new lesson data: `LESSONS` with lesson 1 "Hand tiers" (4 pages, builder's draft prose for user sign-off; fix round 1 corrected page 1 and page 4 prose; fix round 2 corrected page 1 and page 3 prose).
- `src/core/lesson/lesson.test.ts` — new unit/acceptance tests SPEC-03 (unit), SPEC-04 (unit), SPEC-06 (fixture), SPEC-07, SPEC-10, SPEC-11.
- `src/core/lesson/lessons.content.test.ts` — new content test over `LESSONS`: SPEC-04, SPEC-05, SPEC-06, SPEC-08, SPEC-09.
- `src/ui/Learn.tsx` — new Learn screen: lesson list, then the lesson reader with page position, Previous, Next and All lessons.
- `src/ui/Learn.test.tsx` — new happy-dom screen tests SPEC-01, SPEC-02, SPEC-03, SPEC-09.
- `src/ui/routes.ts` — one `ROUTES` entry for Learn (order 1).
- `src/ui/app.css` — lesson list, position, page and navigation styles (44 px controls).
- `src/ui/App.test.tsx` — expected Home markup now includes the Learn entry (not locked).
- `src/ui/BasicDrill.test.tsx` — locked, Q-3: expected Home entries and `ROUTES` gain Learn; click moves to `entries[1]`.
- `e2e/smoke.spec.ts` — locked, Q-3: Home's controls count 1 → 2 and links `['Learn', 'Basic drill']`.
- `e2e/layout-sweep.spec.ts` — locked, Q-3: append-only, four `SWEEP_STATES` entries (Learn, Hand tiers page 1, page 2, last page).
- `README.md` — new "Lessons" section (SPEC-16).

No new dependency.
