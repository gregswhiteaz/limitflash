# Changes — TASK-9.1

- `src/core/mastery/mastery.ts` — new, pure: `MASTERY_WINDOW`, `MASTERY_MIN_CARDS`, `MasteryCategoryId`, `MasteryAnswer`, `CategoryMastery`, `masteryByCategory`, `basedOnText`.
- `src/core/mastery/mastery.test.ts` — new unit tests: SPEC-09 (12 categories in order, per-category 9/10 boundary and membership, 51 → last 50, time-outs, retry/lesson/focus/null-spot ignored, input unchanged, `basedOnText`).
- `src/ui/Progress.tsx` — new Progress screen: h1, the two storage notices, Mastery table, Levels list.
- `src/ui/Progress.acceptance.test.tsx` — new acceptance tests SPEC-01–08.
- `src/ui/routes.ts` — `progress` route entry (order 6).
- `src/ui/app.css` — `.mastery-table` and `.level-list` rules.
- `README.md` — Progress paragraph under "Screens and the layout sweep".
- `e2e/support/seed-answers.ts` — new test-only helper `seedAnswers`: adds answer records through raw IndexedDB.
- `e2e/layout-sweep.spec.ts` — SPEC-10: one appended `SWEEP_STATES` entry "Progress with seeded history" plus its `seedAnswers` import (additive only).
- `e2e/smoke.spec.ts` — re-pin (locked): Home control counts 4→5, link texts append 'Progress'.
- `src/ui/Chart.acceptance.test.tsx` — re-pin (locked TASK-8.1): append `['Progress', '#/progress']` to `home`.
- `src/ui/AdvancedDrill.test.tsx` — re-pin (locked TASK-5.8): append `['Progress', '#/progress']`; drop 'progress' from the stub filter so Progress is not listed twice.
- `src/ui/Learn.test.tsx` — re-pin (locked TASK-3.1): append `['Progress', '#/progress']` to both Home lists.
- `src/ui/BasicDrill.test.tsx` — re-pin (locked TASK-4.1/6.1): append `['Progress', '#/progress']` and `{ id: 'progress', path: '/progress', order: 6 }`.
- `src/ui/deck-resume.acceptance.test.tsx` — re-pin (locked TASK-7.6): append 'Progress' to the activity links (Prettier wrapped the array).
- `src/ui/App.test.tsx` — re-pin (unlocked): Progress `<li>` appended to the markup, title adds "and Progress".
- `src/ui/deck-drill.test.tsx` — re-pin (unlocked): Home link count 4→5.
- `doit/TASK-9.1/changes.md` — this list.
- `doit/TASK-9.1/build-log.md` — build log.

No new dependencies.
