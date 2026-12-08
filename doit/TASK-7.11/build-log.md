## BUILD — TASK-7.11

- Added `spotHands` (`src/core/deal/edge-hands.ts`) and the edge/fold draw with the floor(N/5) fold budget in `buildAdvancedDeck` (Q-1..Q-5 recommended answers); `planDeck` passes free slots to `drawNew`.
- Tests: `edge-hands.acceptance.test.ts` (SPEC-01, 02), `deck-edge.acceptance.test.ts` (SPEC-03..06, heavy loops end `}, 30_000);`, `while`-free seed loops with a bounded guard that throws), two unit tests appended to `deck-rules.test.ts` (SPEC-07, 08). README sentence (SPEC-09).
- Q-6 re-pins: deck-progress seed 18 → 7 (seed found by a temporary search script, deleted); deck-drill S1 5 → 1 with the hidden precondition as an explicit `expect` and a bounded guard on the S2 `while` (the first run with S1 = 5 hung there: card 1 answered Wrong made it due, so the next deck never started with limpers; I stopped only my own vitest process tree); deck-discard (e) clicks the chart-correct answer.
- `npx vitest run` new files: 2 + 4 + 7 passed. `npm test`: 190 files, 846 tests passed; coverage all files 98.96% stmts / 99.6% lines.
- `npm run lint`, `npm run typecheck`, `npm run format`: clean.
- `npm run build`: ok. `npx playwright test` deck-end, deck-resume, deck-retry, deck-storage, deck-summary, advanced-card, advanced-answers, drills-without-lessons, smoke, layout-sweep: 548 passed, 64 skipped, 0 failed.
