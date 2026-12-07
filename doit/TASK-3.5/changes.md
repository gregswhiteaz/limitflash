# Changes — TASK-3.5

- `src/ui/Home.tsx` — reads `StoredAnswersContext` and `LessonTicksContext`; while both are empty, renders the
  "Start here" span after the Learn link and points the link's `aria-describedby` at it (SPEC-02..08, D-1, D-2).
- `src/ui/app.css` — `.home-entries li` flex row, `.home-entries a` flex sizing, `.start-here` (D-2).
- `src/ui/App.test.tsx` — expected static markup now includes the marker on the Learn item (A-2).
- `src/ui/Home.start-here.test.tsx` — new acceptance tests SPEC-02..SPEC-08 (happy-dom + fake-indexeddb).
- `e2e/start-here.spec.ts` — new e2e journey SPEC-01 (fresh install, one Basic answer, page close/reopen).
- `e2e/layout-sweep.spec.ts` — locked, additive: one `SWEEP_STATES` entry "Home, Start here" right after "Home" (SPEC-09).
- `README.md` — Home paragraph: one note on the "Start here" marker (SPEC-10).

No new dependencies.
