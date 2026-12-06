## BUILD

- Implemented `priorActionFor(spot, random?)` raise / raise-and-calls branches per spec section 5 (draw order r → k/c → chosen seats) and passed `random` through `dealAdvancedCard`.
- Wrote the spec's tests at the named paths: `advanced-card.raise.test.ts` (SPEC-01–04), `advanced-card-raise-rules.test.ts` (SPEC-08–10), `AdvancedDrill.raise.test.tsx` (SPEC-05–06), `e2e/raise-action.spec.ts` (SPEC-07). README updated (SPEC-11).
- `npm run format`; `npm run lint` clean; `npm run typecheck` clean.
- `npm test`: 61 files, 256 tests passed; coverage 99.62% lines overall.
- `npm run e2e`: 132 passed, 22 skipped (existing skips), 0 failed; new spec passes in chromium-375x667 and webkit-375x667.
- Locked tests untouched (`git diff --stat` shows only README.md and advanced-card.ts modified).

## FIX (review round 1)

- Item 1 [MAJOR] distribution-and-limper-cap-untested: fixed. Added `BTN raise and raise-and-calls tallies match the approved distributions (D-2, D-3)` to `src/core/deal/advanced-card-raise-rules.test.ts` (10,000 draws per spot, seed 43, ±15% relative tolerance). Checks: BTN raise — each of 6 raisers near 1/6, limpers never above 3, a limper at a non-UTG seat, given r ≥ 3 each limper count 0..3 near 1/4; BTN raise-and-calls — each of 5 raisers near 1/5, given ≥ 2 seats between 1 vs 2 callers near 1/2, every between-seat calls for every raiser, a caller not right after the raiser, after a UTG raise each of the 5 between-seats calls near 0.3.
- Seed robustness: the test passed for seeds 1–30 (0 failures).
- Mutation proof (each applied to `src/core/deal/advanced-card.ts`, run, then reverted; `git diff` on it empty afterwards):
  - (a) `chooseInOrder` always takes `remaining[0]` (draw still consumed): FAILS — `callers after UTG+1: expected [LJ, MP] to deeply equal [CO, HJ, LJ, MP]`.
  - (b) `Math.min(3, r) + 1` → `r + 1`: FAILS — `expected 5 to be less than or equal to 3`.
  - (c) raiser biased one seat later a quarter of the time: FAILS — `BTN raise raiser UTG: 1195/10000`.
- `npm run lint` clean, `npm run typecheck` clean, `npm test`: 61 files, 257 tests passed.
