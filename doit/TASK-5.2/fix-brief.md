# Fix brief — TASK-5.2 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] src/core/deal/advanced-card-raise-rules.test.ts:distribution-and-limper-cap-untested (code review)
- Where: src/core/deal/advanced-card-raise-rules.test.ts:73
- Problem: No test would fail if the approved distributions D-2 and D-3 broke. The suite checks the structure of each story (SPEC-01/03) and that each raiser seat and caller count occurs at least once (SPEC-10). It never checks how often things happen, which seats are chosen, or the cap of 3 limpers.
- Evidence: Each of these mutations of src/core/deal/advanced-card.ts passes every new and existing test: (a) chooseInOrder always takes remaining[0], so callers are always the seats right after the raiser and limpers are always UTG.. (no test looks at which seats call or limp); (b) Math.min(3, r) changed to r, which allows up to 5 limpers at the BTN (SPEC-01 only requires fold|limp before the raise; SPEC-10 only checks for 0 and >0 limpers); (c) a raiser biased toward late seats (SPEC-10 only checks that every seat appears at least once in 10,000 draws). SPEC-09 cannot catch any of these because it replays through priorActionFor itself. D-2 and D-3 are material decisions flagged for user review (randomness/fairness), so a regression in them would not be noticed.
- Expected fix: Add one tally test to the unlocked advanced-card-raise-rules.test.ts using the existing 10,000-draw loop. For BTN raise: each of the 6 raisers within about ±15% of 1/6; the limper count never above 3; given raiser index r ≥ 3, each count 0..3 near 1/4. For BTN raise-and-calls: each of the 5 raisers near 1/5; given m ≥ 2 seats between, 1 vs 2 callers near 1/2; every seat between the raiser and the learner appears as a caller, and for one fixed raiser each between-seat calls at a similar rate. Also assert at least one limper or caller at a seat that is not right after the raiser / not UTG. Use tolerances loose enough that a fixed seed is not fragile.

