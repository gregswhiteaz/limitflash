---
id: doc-15
title: 'TASK-1.6: Deal Advanced spots only from the 47 drillable spots'
type: other
created_date: '2026-12-06T09:40:00Z'
updated_date: '2026-12-06T09:40:00Z'
---
# TASK-1.6: Deal Advanced spots only from the 47 drillable spots

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 (backlog field; the orchestrator calls this the first M2 story) · Requirements: REQ-002 (REQ-002.1–002.3), pins TASK-1.5 D-1 (REQ-048.3) · Branch: doit/TASK-1.6

## What was asked
Add a pure module that lists the 47 spots a chart-following player can reach at a 9-handed table, and a seeded draw of one Advanced card (spot and hand class) that never returns an excluded spot. Also pin the seeded random source's rejection path to TLH Trainer's `nextIntUnbiased`, so removing the rejection loop fails a test. There is no UI. Spec: doit/TASK-1.6/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | "The table" is the existing `SEATS` constant. A new test covers it. No new table alias or module | yes | `SEATS` is already the nine seats in acting order. A second constant could drift | Add `src/core/table/table.ts` (TASK-1.10 may) |
| A-2 | Module is `src/core/deal/advanced-deal.ts`. `DRILLABLE_SPOTS` is a filter of `CHART_SPOTS`, so it keeps chart order (= TLH `APPLICABLE_SPOTS` order) | yes | Mirrors `basic-deal.ts` | Move to `src/core/chart/drillable.ts` |
| A-3 | `drawAdvancedCard` returns `{ spot, hand }` only: no suits, chart cell or prior action | yes | AC asks for spot and hand class. Suits come from `dealBasicCard` (TASK-5.8) | Flat shape, or include hole cards |
| A-4 | `drawAdvancedCard(random)` has no filter parameters | yes | Minimal draw, no error path. TASK-5.7 and TASK-7.11 add filters | Add `spots`/`hands` params |
| A-5 | The 10,000-draw test uses seed 1 and runs in normal `npm test` | yes | About 2 ms. Only slow checks are opt-in | Seed 0, or `*.slow.test.ts` |
| A-6 | The AC#4 test is appended to `random-rules.test.ts` (not locked) with literal TLH values. TLH code is not imported | yes | Cross-repo import would break CI | Separate `random-tlh.test.ts` |
| A-7 | No README change | yes | Nothing a user or developer runs or sees changes | Add a line under "Pure modules" |

## Clarifications and decisions
- Q-1 (hand-class distribution until TASK-7.11): auto-accepted in autopilot with the recommended option. This was not a user answer. The hand class is uniform over the 169 classes via `random.pick(HAND_CLASSES)`, as in the Basic deal. TASK-7.11 replaces it with REQ-026 edge-favouring. Please review (D-2).
- D-1: spot is `random.pick(DRILLABLE_SPOTS)`, uniform over the 47, drawn first (REQ-025.5).
- D-3: AC#4 pins seed 1: `int(2 ** 31 + 1)` × 5 = `1221072079, 1052310914, 2111768064, 722541297, 1844471809`. About half of raw draws are rejected at that range, so the loop is exercised.

## What was built
- `src/core/deal/advanced-deal.ts` (new): `AdvancedCard`, `DRILLABLE_SPOTS` (`CHART_SPOTS` minus UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls, UTG+1 re-raise-not-mine), `drawAdvancedCard(random)` (two `pick` draws, spot then hand, one stream).
- `src/core/deal/advanced-deal.test.ts` (new): 4 tests.
- `src/core/random/random-rules.test.ts`: one appended test (TLH golden values).
- No new dependency. E05 and E07 will consume the exports.

## How it was verified
| SPEC | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01 | AC#1 | `SEATS` equals the nine seats in order; every drillable seat is one of them | Pass |
| SPEC-02 | AC#2 | 47 unique spots = chart minus the five literals; per-situation counts `[8,8,6,5,9,7,2,2]` | Pass |
| SPEC-03 | AC#3 | 10,000 draws, seed 1: no excluded spot, all 47 spots and 169 hands seen | Pass |
| SPEC-04 | AC#3 | Draw order and golden cards (`BTN raise-and-calls 54s`, `SB re-raise-not-mine T8o`, `MP raise-and-calls 42o`) | Pass |
| SPEC-05 | AC#4 | `int(2**31+1)` matches TLH `nextIntUnbiased` | Pass |
| SPEC-06 | DoD 1–3 | lint, typecheck, `npm test` (19 files, 86 tests, 100% lines), `npm run test:tooling` (19 tests) | Pass (gate fix-2) |
| SPEC-07 | DoD 4–8 | No UI, e2e, CI, config or other core change | Pass |

- Judge round 1: PASS, 7/7. It checked against TLH's `APPLICABLE_SPOTS` and TLH's own `nextIntUnbiased`. The reviewer's mutation probes were all caught: removing the rejection loop, a plain-floor `int`, dropping or adding an exclusion, excluding the wrong UTG+1 spot, and swapping the pick order.
- Gate runs: 2 (build-1, fix-2), both pass; 123 changed lines against a budget of 160. CI run 47633694608 on 2f2ccbe is recorded in changes.md.

## Review
Round 1 (code and security): no findings. Nothing to resolve.

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npx vitest run src/core/deal src/core/random`, or the full set: `npm run lint && npm run typecheck && npm test && npm run test:tooling`.

## Run metrics
Questions: 1 (auto-accepted) · assumptions: 7 (state.json counts 0) · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 123 (3 files).

## Known limitations and follow-ups
- Out of scope, already owned: due/new choice and Leitner (TASK-7.1, 7.2); REQ-026 edge-favouring and the 20% obvious-fold cap (TASK-7.11); level filter (TASK-5.7); Focus filter (TASK-10.1); hole cards for an Advanced card (TASK-5.8); prior action and legal answers (TASK-5.2–5.5, TASK-1.7); seat groups and names (TASK-1.10).
- Follow-ups: none new.
- Not tracked (infra, below the value bar): none.

## Lessons for the factory (proposals — not applied)
- The spec draft quoted 27 tooling tests (from `vitest list`, which counts sandbox probe entries). The runner summary says 19. The orchestrator corrected it. This is the second occurrence (also seen in TASK-2.2). Proposal: add a rule to the spec template and planner prompt that test counts come from the runner summary (`npm run test:tooling`), never from `vitest list`.
- Minor: `state.json` shows `assumptions: 0` although the spec logs A-1..A-7. Proposal: have the orchestrator count the spec's assumptions table into the run metrics.
