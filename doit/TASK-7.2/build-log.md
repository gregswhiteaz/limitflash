## BUILD (2026-12-07)
- Added `parseCardKey` to `schedule.ts`; created `src/core/deck/deck.ts` (generic `planDeck` for the key phase, then dealing in deck order from the same `createRandom(seed)` stream; soonest-due fill reuses `dueCards(schedules, +Infinity)` for the dueAt-then-key order).
- Wrote 8 acceptance tests (`deck.test.ts`), 5 unit tests (`deck-rules.test.ts`), 1 unit test (`parse-card-key.test.ts`). Heavy tests end with `}, 30_000);`.
- `npm run format` ok; `npm run lint` 0 warnings, Prettier clean; `npm run typecheck` ok.
- `npm test`: Test Files 113 passed (113), Tests 426 passed (426); coverage thresholds met; `deck.ts` 100% lines (37/37).
- `npm run test:tooling`: Test Files 9 passed (9), Tests 32 passed (32).
- Runtimes under `npm test` (coverage): AC#5 797 ms, AC#6 329 ms, AC#8 225 ms (without coverage: 472 / 222 / 145 ms).
