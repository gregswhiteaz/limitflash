# TASK-5.3 changes

- `src/core/deal/advanced-card.ts`: `priorActionFor(spot, random?)` gains re-raise (R-1 UTG–SB, R-2 BB) and re-raise-not-mine (R-3) stories as private helpers; a missing random source throws `A random source is needed for <seat> <situation>`; `DealtAdvancedCard.prior` doc comment widened (A-7).
- `src/core/deal/advanced-card.reraise.test.ts`: acceptance SPEC-01 … SPEC-04 (10,000 per spot / per situation, `30_000` ms timeouts).
- `src/core/deal/advanced-card-reraise-rules.test.ts`: unit SPEC-06 … SPEC-09 (errors, draw order and reproducibility, every shape occurs, Q-1 tallies).
- `src/core/deal/advanced-card-raise-rules.test.ts`: unbuilt list uses `SB blind-defence-early` instead of `HJ re-raise` (now built).
- `src/ui/AdvancedDrill.reraise.test.tsx`: acceptance SPEC-05 (happy-dom, 50 + 50 cards through `AdvancedCardView`).
- `README.md`: Advanced drill paragraph mentions re-raise and re-raise-not-mine stories (SPEC-10).

No new dependencies. No locked-test, CI, Playwright config or layout-sweep changes; the routed drill still deals unopened only (D-1).
