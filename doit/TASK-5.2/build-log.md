## BUILD

- Implemented `priorActionFor(spot, random?)` raise / raise-and-calls branches per spec section 5 (draw order r → k/c → chosen seats) and passed `random` through `dealAdvancedCard`.
- Wrote the spec's tests at the named paths: `advanced-card.raise.test.ts` (SPEC-01–04), `advanced-card-raise-rules.test.ts` (SPEC-08–10), `AdvancedDrill.raise.test.tsx` (SPEC-05–06), `e2e/raise-action.spec.ts` (SPEC-07). README updated (SPEC-11).
- `npm run format`; `npm run lint` clean; `npm run typecheck` clean.
- `npm test`: 61 files, 256 tests passed; coverage 99.62% lines overall.
- `npm run e2e`: 132 passed, 22 skipped (existing skips), 0 failed; new spec passes in chromium-375x667 and webkit-375x667.
- Locked tests untouched (`git diff --stat` shows only README.md and advanced-card.ts modified).
