---
id: doc-37
title: 'TASK-5.3: Drill re-raise and re-raise-not-mine spots with a realistic story'
type: other
created_date: '2026-12-06T23:38:00Z'
updated_date: '2026-12-06T23:38:00Z'
---
# TASK-5.3: Drill re-raise and re-raise-not-mine spots with a realistic story

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 (Drill Advanced: make the play) · Milestone: m-1 · Requirements: REQ-016.4, REQ-017.5, REQ-017.6, REQ-017.9 · Branch: doit/TASK-5.3

## What was asked
`priorActionFor` builds a random, realistic prior action for re-raise spots (UTG to BB) and re-raise-not-mine spots (MP to BB), so that the classifier reads each back as the card's situation and the existing Advanced card view draws it as markers plus one line of text. Spec: doit/TASK-5.3/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (a) | Auto-accepted: uniform draws. UTG-SB re-raiser uniform over later seats; BB re-raise limper count uniform 1-3, limping seats uniform (SB limp = complete), re-raiser uniform among limpers; not-mine raiser uniform up to two seats before the learner, re-raiser uniform among seats between | yes | Mirrors TASK-5.2 | Change draws in `advanced-card.ts` and the SPEC-09 tallies |
| Q-2 | Auto-accepted: AC#5 reworded (via backlog CLI) so the BB re-raise line keeps the approved limp form, e.g. "UTG limps, SB completes, you raise, UTG re-raises. You're on the BB." | yes (user-visible text) | Literal AC text would break locked TASK-5.9 behaviour | Change `actionLine` and its locked test |
| D-1 | Routed Advanced drill still deals unopened cards only; new cards come from `dealAdvancedCard(random, spots)`. TASK-5.7 switches the route | yes | Locked tests pin the route | TASK-5.7 |
| D-2 | Lists run until the action is back on the learner (UTG-SB: includes the learner's raise and later seats; not-mine: no limps or calls, others fold) | no | Matches locked fixtures and AC#5 text | |
| A-1/A-2 | Signature unchanged; a re-raise spot without `random` throws `A random source is needed for <seat> <situation>`; helpers private, no new exports | yes | Same as TASK-5.2 | |
| A-3/A-6 | No layout-sweep change and no new e2e (routed screen unchanged; AC#5 checked in happy-dom) | yes | Lean CI rule | Add sweep state when TASK-5.7 routes it |
| A-4 | "10,000 prior actions" means 10,000 per spot (AC#1-3) and per situation (AC#4), in the normal suite with 30_000 ms timeouts | yes | Strictest reading | |

## Clarifications and decisions
Q-1 and Q-2 were auto-accepted at the recommended option (autopilot). See qa.md. D-1 to D-4 are in spec.md section 2.

## What was built
- `src/core/deal/advanced-card.ts`: private story helpers R-1 (UTG-SB re-raise), R-2 (BB re-raise with 1-3 limpers) and R-3 (re-raise-not-mine) reached from `priorActionFor(spot, random?)`. `dealAdvancedCard(random, spots)` now deals full cards for these spots. `DealtAdvancedCard.prior` doc comment widened.
- Tests: `advanced-card.reraise.test.ts` (AC#1-4, locked), `advanced-card-reraise-rules.test.ts` (errors, draw order, reproducibility, shapes, tallies), `AdvancedDrill.reraise.test.tsx` (AC#5, locked, 50 + 50 cards via `AdvancedCardView`); `advanced-card-raise-rules.test.ts` unbuilt list now uses `SB blind-defence-early`.
- `README.md`: Advanced drill paragraph mentions the new stories.
- No new dependencies, no locked-test, CI or layout-sweep changes.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..04 | AC#1-4 | Property tests, 10,000 draws per spot/situation, fixed seeds, classifier round-trip | Pass | advanced-card.reraise.test.ts |
| SPEC-05 | AC#5 | happy-dom render of 100 cards | Pass | AdvancedDrill.reraise.test.tsx |
| SPEC-06..09 | errors, draw order, shapes, distributions | Unit tests | Pass | advanced-card-reraise-rules.test.ts |
| SPEC-10/11 | README, gates | lint, typecheck, coverage | Pass | gates/fix-2.json |

`npm test`: 64 files, 266 tests, coverage 99.63% lines. `npm run e2e`: 132 passed, 22 skipped. Lint and typecheck clean. Judge round 1: PASS (all 5 ACs and 8 DoD items), no failed items.

## Review
Round 1 code review: no findings. Security review skipped (pure core logic).

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npm test -- src/core/deal` runs the story tests. The routed drill does not deal these cards yet (TASK-5.7).

## Run metrics
Questions 2 (auto-accepted) · assumptions 7 logged · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · changed lines 491 (6 files).

## Known limitations and follow-ups
- [trainer] Measure a BB re-raise card (up to 3 double-marker seats, longer line) in the 375 x 667 layout fit. Already added as TASK-5.7 AC#7.
- Re-raise and re-raise-not-mine cards reach users only when TASK-5.7 routes them (D-1).

## Lessons for the factory (proposals — not applied)
None; the run had no send-backs or failures.
