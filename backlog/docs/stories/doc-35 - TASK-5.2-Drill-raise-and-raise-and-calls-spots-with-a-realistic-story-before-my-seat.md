---
id: doc-35
title: >-
  TASK-5.2: Drill raise and raise-and-calls spots with a realistic story before
  my seat
type: other
created_date: '2026-12-06T22:42:00Z'
updated_date: '2026-12-06T22:42:00Z'
---
# TASK-5.2: Drill raise and raise-and-calls spots with a realistic story before my seat

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-017.3, REQ-017.4, REQ-017.9, REQ-016.2, REQ-016.4 (DoD: REQ-046.1, 046.4, 047.2, 048.2, 048.4, 049.1) · Branch: doit/TASK-5.2

## What was asked
Make `priorActionFor` build random, realistic stories for raise spots (UTG+1 to BTN) and raise-and-calls spots (MP to BTN). One seat raises. Raise spots may have limpers before the raiser. Raise-and-calls spots have 1 to 2 callers after the raiser. Every other seat folds. The TLH-rules classifier must read each story back as the card's situation. The existing Advanced card view must draw the story, and the CO learner / BTN seat placement must be pinned. Spec: doit/TASK-5.2/spec.md.

## Assumptions made without asking — please review
All were auto-accepted at the recommended answer in autopilot. They are not user decisions.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 / D-2 (randomness/fairness) | The raiser is drawn evenly from the seats that can raise. The caller count is drawn evenly from 1..min(2, seats between raiser and learner). Callers are drawn evenly from those seats. | yes | Simple and fair, with no bias toward any seat | Change the draws in the private helpers in `advanced-card.ts`. The tally test pins the current shares and must be updated. |
| Q-2 / D-3 (randomness/realism) | Raise spots have 0..min(3, seats before the raiser) limpers, drawn evenly, and the limping seats are drawn evenly. | yes | The cap of 3 matches REQ-017.2 | Same place as above |
| D-1 (scope) | The routed app (`#/advanced`) still deals only unopened cards until TASK-5.7. Raise cards are visible only through tests and the e2e fixture page for now. | yes | The level-aware dealer belongs to TASK-5.7 | TASK-5.7 switches the dealer |
| A-1 | Signature `priorActionFor(spot, random?)`. `random` is optional so locked callers still compile. A raise or raise-and-calls spot without it throws `A random source is needed for <seat> <situation>`. | yes | One entry point | Make `random` required and update the locked callers |
| A-2 | The generator is private helpers in `advanced-card.ts`. There are no new exports. | yes | Smallest surface | Move to a new module |
| A-3 | No layout-sweep change. The routed screen is unchanged, so the existing sweep state still covers every reachable state. | yes | Avoids editing a locked file | Add a sweep state when TASK-5.7 makes raise cards reachable |
| A-4 | "10,000 prior actions" means 10,000 per spot for AC#1 and AC#3, and 10,000 per situation for AC#4. All run in the normal suite. | yes | Strictest reading, and the suite stays fast | Spread the draws |
| A-5 | Fixed seeds: 31 (AC#1), any 0–99 (AC#2), 32 (AC#3), 33 and 34 (AC#4), 35 (AC#5), 36 (e2e). | yes | Distinct streams | Other seeds |
| A-6 | The one e2e journey is a new file, `e2e/raise-action.spec.ts`. It renders a dealt CO raise-and-calls card through the fixture page. | yes | Existing e2e files are locked and the route can't show raise cards | Append to a locked file |

## Clarifications and decisions
- Q-1 (D-2) and Q-2 (D-3) are above, auto-accepted.
- D-1: the app keeps dealing unopened cards only. The layout fit of raise cards (a longer action line) is checked when TASK-5.7 makes them reachable. An AC for this was added to TASK-5.7 on 2026-12-06.

## What was built
- `src/core/deal/advanced-card.ts`: `priorActionFor(spot, random?)` gains raise and raise-and-calls stories. A raise story picks the raiser, then limpers before it, and folds the rest. A raise-and-calls story picks the raiser, then 1–2 callers after it. `dealAdvancedCard` passes its random source to `priorActionFor` after drawing the suits. Situations not built yet (limpers, re-raise, blind defence) still throw `No prior action yet for ...`.
- `src/core/deal/advanced-card.raise.test.ts`: acceptance tests for AC#1–#4.
- `src/core/deal/advanced-card-raise-rules.test.ts`: unit tests for errors, reproducibility and draw order, and outcome coverage. A BTN tally test was added in fix round 1.
- `src/ui/AdvancedDrill.raise.test.tsx`: happy-dom tests for AC#5 and the AC#6 placement.
- `e2e/raise-action.spec.ts`: the e2e journey in Chromium and WebKit, with measured CO / BTN box centres.
- `README.md`: the Advanced drill paragraph mentions the new stories and when they are dealt.
- No new dependencies. No CI, tooling or locked-test changes.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | 10,000 per raise spot | Pass | `advanced-card.raise.test.ts` |
| SPEC-02 | AC#2 | UTG+1 raise is UTG alone | Pass | same |
| SPEC-03 | AC#3 | 10,000 per raise-and-calls spot | Pass | same |
| SPEC-04 | AC#4 | 10,000 per situation read back by the classifier | Pass | same |
| SPEC-05, 06 | AC#5, AC#6 | happy-dom render of 50 + 50 cards and seat placement | Pass | `AdvancedDrill.raise.test.tsx` |
| SPEC-07 | AC#5, AC#6 | real browsers, markers, line, measured placement | Pass | `e2e/raise-action.spec.ts` |
| SPEC-08, 09, 10 | errors, order, coverage | unit tests, plus the tally test for D-2 / D-3 | Pass | `advanced-card-raise-rules.test.ts` |
| SPEC-11, 12 | gates, docs, a11y, sweep | `npm test` and `npm run e2e`, lint, typecheck | Pass | gates/fix-4.json |

- Gates: 4 runs, last PASS (`npm test && npm run e2e`). Branch CI run 47711067182 is green on 2f8aca1.
- Judge round 1: PASS on 12/12 SPEC items, with all ACs and DoD ticked. The judge ran its own checker over 132,000 stories, checked the exact story distribution at 60,000 draws per spot, and checked seat placement in real browsers.

## Review
- Round 1 code review: one MAJOR. No test pinned the D-2 / D-3 distributions or the 3-limper cap. Fixed by a BTN tally test. The builder showed it fails on three mutations.
- Round 2 code review: clean.
- Security: round 1 had no findings. Round 2 was skipped because the diff was test-only (first use of the new skip rule; recorded in `reviews/round-2/security.json`).

### Non-blocking review notes
- MINOR (round 1, still open): rename the private helper `chooseInOrder` to `chooseDistinct`. Not tracked.

## How to try it
- `npm test` runs the whole suite, including the 10,000-per-spot checks.
- `npm run e2e` runs the browser journey.
- `npx vitest run src/core/deal` runs only the deal tests.
- The routed `#/advanced` screen shows unopened cards only until TASK-5.7.

## Run metrics
Questions asked: 0 (2 auto-accepted) · assumptions logged: 6 (A-1..A-6) plus D-1 · review rounds: 2 · judge rounds: 1 · gate runs: 4 · escalations: 0 · changed lines: 511 across 6 files, excluding the doit work folder (gate fix-4).

## Known limitations and follow-ups
- Raise cards are not reachable in the routed app until TASK-5.7.
- Layout fit of raise cards (longer action line): already tracked as an AC on TASK-5.7 (added 2026-12-06). No new task.
- Not tracked (below the value bar): the `chooseInOrder` to `chooseDistinct` rename.
- No other follow-ups.

## Lessons for the factory (proposals — not applied)
- The round 1 MAJOR was a missing test for the chosen distributions. The spec's test plan could name a tally test for every Q/D decision about randomness, so the builder writes it first.
