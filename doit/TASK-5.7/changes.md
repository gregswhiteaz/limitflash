# Changes — TASK-5.7

- `src/core/deal/level-deal.ts` — created: pure `SpotFilter`, `dealableSpots(unlocked, filter?)`, `dealLevelCard(random, unlocked, filter?)` (reuses `DRILLABLE_SPOTS`, `levelOf`, `seatGroupOf`, `dealAdvancedCard`).
- `src/core/deal/level-deal.test.ts` — created: acceptance SPEC-01 … SPEC-05.
- `src/core/deal/level-deal-rules.test.ts` — created: unit SPEC-08, SPEC-09.
- `src/ui/stored-answers.ts` — created: `StoredAnswersContext` (default `[]`), read-only share of the answers loaded at launch (D-4).
- `src/ui/StorageGate.tsx` — modified: wraps `children` in `StoredAnswersContext.Provider` with `view.progress.answers` in the `loaded` and `unavailable` views.
- `src/ui/AdvancedDrill.tsx` — modified: deals with `dealLevelCard(createRandom(seed), unlockedLevels(answers))` from the context; `card` prop doc updated.
- `src/ui/AdvancedDrill.levels.test.tsx` — created: acceptance SPEC-06, SPEC-07 (happy-dom, fake-indexeddb).
- `src/ui/AdvancedDrill.levels-rules.test.tsx` — created: unit SPEC-10.
- `src/ui/advanced-fixtures.ts` — modified: new `LAYOUT_FIXTURES` (BTN raise with three limpers; BB re-raise with three limpers).
- `e2e/layout-sweep.spec.ts` — modified: two `SWEEP_STATES` entries on a `screenFixtureHtml` page (SPEC-11).
- `README.md` — modified: Advanced drill paragraph says cards come from the unlocked levels via `level-deal.ts` (SPEC-12).

No new dependencies. `src/ui/app.css` unchanged (both new sweep states fit).
