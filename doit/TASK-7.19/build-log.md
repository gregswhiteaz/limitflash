
## BUILD (TASK-7.19)
- Changed the `spotHands` predicate (A-1) and doc comment; re-pinned the TASK-7.11 acceptance tests (expected values only, assertions added per SPEC-01/02/04/05, BTN obvious-fold skip per A-2); re-pinned `deck-rules.test.ts` counts; README line.
- `npx vitest run` on the three edge/deck files: 14 passed.
- `npm run format`, `npm run lint` (clean), `npm run typecheck` (clean).
- `npm test`: 206 files, 905 tests passed. `npm run e2e`: 648 passed, 68 skipped.
- Mutation check (old predicate restored temporarily): SPEC-01, SPEC-02, SPEC-04 (and the 4-new-card test) fail; restored.
