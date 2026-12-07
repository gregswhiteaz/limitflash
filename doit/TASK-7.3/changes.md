# Changes — TASK-7.3

- `src/ui/deck-run.ts` — `useDeckRun` exposes `answered`, `total`, `ended`; Continue after the last card sets `ended` (rollover removed, no further `seeds()`/build/write); `answer` ignored once ended.
- `src/ui/deck-view.tsx` — new: `DeckProgress` ("<answered> / <total>", not a live region) and `DeckComplete` (focused h1 "Deck complete" + progress).
- `src/ui/BasicDrill.tsx` — deck mode renders the progress line under the h1, and `DeckComplete` once the deck ends.
- `src/ui/AdvancedDrill.tsx` — deck mode renders its own h1 + progress line, `AdvancedCardView heading={null}`, and `DeckComplete` once ended.
- `src/ui/LessonPractice.tsx` — each stored practice answer calls the session's `recordAnswer(record, storedSchedule)` (AC#7).
- `src/ui/app.css` — `.deck-progress { margin: 0; }`.
- `src/ui/deck-progress.acceptance.test.tsx` — new acceptance tests SPEC-01..07.
- `src/ui/deck-drill.test.tsx` — 7.15 rollover test rewritten as SPEC-10 (all assertions kept); new SPEC-09 progress/deck-end unit test; no-provider test plays to the end.
- `src/ui/lesson-session.test.tsx` — new unit tests SPEC-11 (save failure, no provider, schedules in answer order).
- `e2e/deck-end.spec.ts` — new e2e journey SPEC-08.
- `e2e/basic-drill-seed.spec.ts` — re-pinned (locked, TASK-4.2): after card 20 asserts "Deck complete", then Back to Home → Basic drill; header comment updated; every assertion kept.
- `e2e/layout-sweep.spec.ts` — additive (locked): `DeckProgress`/`DeckComplete` import and 3 new `SWEEP_STATES` entries.
- `README.md` — Basic/Advanced drill progress and deck end, rollover sentence removed, basic-drill-seed sentence updated, lesson practice session refresh.

No new dependency.
