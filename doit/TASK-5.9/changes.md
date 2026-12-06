# TASK-5.9 changes

- `src/core/prior-action/action-line.ts`: new pure `actionLine(prior, learner)`, the one line of text (D-1, D-3).
- `src/core/prior-action/action-line.test.ts`: unit SPEC-09, SPEC-10.
- `src/ui/TableDiagram.tsx`: required `prior` prop, `ACTION_LABELS`, one `.seat-action[data-action]` marker per prior action on its seat (A-4, A-5, D-2).
- `src/ui/AdvancedDrill.tsx`: `AdvancedCardView` passes `card.prior` to the diagram and renders the `action-line` paragraph below it.
- `src/ui/advanced-fixtures.ts`: test-only `ACTION_FIXTURES` (nine cards, all 8 situations) and `ActionFixtureId`; `ADVANCED_FIXTURES` unchanged (A-1, A-2).
- `src/ui/app.css`: `.seat-action` and `.action-line` rules (D-2).
- `src/ui/AdvancedDrill.actions.test.tsx`: acceptance SPEC-01 … SPEC-08, unit SPEC-11 (happy-dom).
- `e2e/prior-action.spec.ts`: the story's one e2e journey (SPEC-12).
- `README.md`: Advanced drill paragraph mentions the markers and the action line (SPEC-13).

No new dependencies. No CI, tooling, Playwright config or locked-test changes.
