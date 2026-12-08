# Changes — TASK-10.1

- `src/core/focus/focus-filter.ts` — added `spotFilterOf`, `dealFocusCard`, `hasFocusSpots` (map a Focus choice onto the level dealer's `SpotFilter`).
- `src/core/focus/focus-filter.test.ts` — SPEC-06 unit test for the three helpers.
- `src/core/focus/focus-deal.acceptance.test.ts` — new; SPEC-02, SPEC-03, SPEC-04 10,000-deal acceptance tests.
- `src/ui/FocusDrill.tsx` — Start button (disabled when the choice has no dealable spot) and the `FocusRun` drill that stores each answer with mode `focus`.
- `src/ui/FocusDrill.drill.acceptance.test.tsx` — new; SPEC-05, SPEC-07 happy-dom acceptance tests.
- `src/ui/FocusDrill.acceptance.test.tsx` — locked TASK-10.7 test, Q-5 re-pin only: "no buttons" becomes exactly one button labelled Start.
- `src/ui/app.css` — `.focus-start` (44 px touch target).
- `e2e/layout-sweep.spec.ts` — additive: three SWEEP_STATES entries (chooser with Start, drill card Late + Level 2 with the AC#1 journey, drill feedback) — SPEC-01, SPEC-08.
- `e2e/support/seed-answers.ts` — added `readStoredAnswers(page)`.
- `README.md` — Focus drill paragraph documents Start and the drill (SPEC-09).

No new dependencies.
