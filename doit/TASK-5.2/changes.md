# TASK-5.2 changes

- `src/core/deal/advanced-card.ts`: `priorActionFor(spot, random?)` gains raise (R-1, R-2) and raise-and-calls (R-3) stories via private helpers; missing random source throws `A random source is needed for <seat> <situation>`; `dealAdvancedCard` passes its random source after drawing the suits.
- `src/core/deal/advanced-card.raise.test.ts`: acceptance SPEC-01 … SPEC-04 (10,000 per spot / per situation).
- `src/core/deal/advanced-card-raise-rules.test.ts`: unit SPEC-08, SPEC-09, SPEC-10, plus a BTN tally test pinning D-2 / D-3 (raiser shares, 3-limper cap, limper and caller counts, caller seats) — fix round 1.
- `src/ui/AdvancedDrill.raise.test.tsx`: acceptance SPEC-05, SPEC-06 (happy-dom, `AdvancedCardView`).
- `e2e/raise-action.spec.ts`: the story's one e2e journey, SPEC-07 (Chromium and WebKit, measured CO / BTN centres).
- `README.md`: Advanced drill paragraph mentions raise and raise-and-calls stories and when the drill deals them (SPEC-11).

No new dependencies. No CI, tooling, Playwright config or locked-test changes; the routed drill still deals unopened only (D-1).
