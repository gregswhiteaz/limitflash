# Changes — TASK-7.13

- `src/ui/deck-run.ts` — a new deck takes its size from `useSettings().deckSize` unless the `deckSize` test hook is passed (D-1); read once in the `useState` initializer (A-2). Dropped the `DEFAULT_SETTINGS` import; doc comment updated.
- `src/ui/BasicDrill.tsx` — doc comments: the route deals the Settings deck size.
- `src/ui/AdvancedDrill.tsx` — doc comments: the route deals the Settings deck size.
- `src/ui/deck-size.acceptance.test.tsx` — new acceptance tests SPEC-01 to SPEC-04 (AC#1 to AC#4).
- `src/ui/deck-drill.test.tsx` — appended unit tests SPEC-05 (size fixed per mounted deck) and SPEC-06 (hook wins over Settings); added imports.
- `e2e/layout-sweep.spec.ts` — one additive `SWEEP_STATES` entry "Basic drill, deck size 10 from Settings" (SPEC-07).
- `README.md` — Basic/Advanced paragraphs use the Settings deck size (20 by default); Settings paragraph says a deck in progress or resumed keeps its size (SPEC-09).

No new dependencies.
