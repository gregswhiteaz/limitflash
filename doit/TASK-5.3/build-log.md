# TASK-5.3 build log

## Build (round 0)
- Added R-1/R-2/R-3 stories to `src/core/deal/advanced-card.ts` (reusing `chooseInOrder`; draw order as spec §5).
- Wrote acceptance tests (SPEC-01–05) and unit tests (SPEC-06–09); swapped `HJ re-raise` for `SB blind-defence-early` in the raise-rules unbuilt list; README paragraph.
- Every 10,000-draw `it` ends `}, 30_000);` (acceptance and the two 10,000-draw unit tests).
- `npm run format` done; `npm run lint` clean; `npm run typecheck` clean.
- `npm test`: 64 files, 266 tests passed; coverage all files 99.63% lines.
- `npm run e2e`: 132 passed, 22 skipped (unchanged suite).
