# TASK-5.8 changes

- `src/core/prior-action/seat-action.ts`: new pure module: `ActionKind`, `ACTION_KINDS`, `SeatAction`, `toClassifierActions` (D-3).
- `src/core/prior-action/seat-action.test.ts`: unit test SPEC-11.
- `src/core/deal/advanced-card.ts`: new pure module: `DealtAdvancedCard`, `UNOPENED_SPOTS`, `priorActionFor`, `dealAdvancedCard` (D-4).
- `src/core/deal/advanced-card.test.ts`: acceptance SPEC-02, 03, 04; unit SPEC-09, 10, 12.
- `src/ui/TableDiagram.tsx`: the 9-seat table diagram and the pure `seatSlot` geometry (D-1, A-5, A-6).
- `src/ui/TableDiagram.test.ts`: unit test SPEC-13.
- `src/ui/AdvancedDrill.tsx`: `AdvancedCardView` and the routed `AdvancedDrill` screen (one card per mount, A-2).
- `src/ui/AdvancedDrill.test.tsx`: acceptance SPEC-01, 05, 06, 08, 14 (happy-dom).
- `src/ui/advanced-fixtures.ts`: test-only AKo (Ah Kd) fixture cards for all 9 seats; BB is a limpers card (A-3).
- `src/ui/routes.ts`: registers the `advanced` route (A-1).
- `src/ui/app.css`: table diagram layout rules (`.table-diagram`, `.table-felt`, `.table-you`, `.table-seats`, `.seat`, `.dealer-button`, `.blind-chip`).
- `src/ui/App.test.tsx`: expected Home markup gains the Advanced drill entry (not locked).
- `src/ui/BasicDrill.test.tsx`: locked re-pin (Q-2): expected Home entries and `ROUTES` gain advanced.
- `src/ui/Learn.test.tsx`: locked re-pin (Q-2): both expected Home lists gain Advanced drill.
- `e2e/smoke.spec.ts`: locked re-pin (Q-2): Home control counts 2 → 3, links gain 'Advanced drill'.
- `e2e/layout-sweep.spec.ts`: locked, add-only (Q-2): appended "Advanced drill card" sweep state.
- `e2e/advanced-card.spec.ts`: the story's one e2e journey (SPEC-07) on server-rendered fixture pages.
- `e2e/support/home-fixture.ts`: new `screenFixtureHtml(element)`; `homeFixtureHtml` now uses it (A-9).
- `README.md`: "Advanced drill" paragraph (SPEC-16).

No new dependencies. No CI, tooling or Playwright config changes.
