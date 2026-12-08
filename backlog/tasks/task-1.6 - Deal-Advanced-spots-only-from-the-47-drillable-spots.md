---
id: TASK-1.6
title: Deal Advanced spots only from the 47 drillable spots
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.2
  - TASK-1.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-15
parent_task_id: TASK-1
priority: high
type: task
ordinal: 13000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want Advanced cards drawn only from spots a chart-following player can reach at a 9-handed table, so that I never drill a situation that cannot happen.

The table has exactly nine seats in preflop acting order UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB. Drillable spots = the 52 chart spots minus UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine (47; UTG unopened and UTG re-raise stay). Provide a pure draw of an Advanced card's spot and hand class using the seeded random source from E01-S12. Enabler (pure logic, no UI): the learner sees this through E05-S02..E05-S05, E07-S01, E08-S01, E10-S06; learner benefit: I never drill a situation that cannot happen.

## Requirements covered
- REQ-002 (Must): Drillable spots and seats — The app shall deal Advanced cards only at a 9-handed table and only in the 47 drillable spots.

Covers: REQ-002

## Notes
E05 (Advanced card, prior action) and E07 (deck composition) should consume drillableSpots from here. TLH order of spots: APPLICABLE_SPOTS['full-ring'] in limitholdem/src/advice/preflop-chart.ts.

Plan key: E01-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the table, When its seats are listed, Then there are exactly nine, in the order UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB [REQ-002.1]
- [x] #2 Given chart version 1, When the drillable spots are listed, Then there are exactly 47: all 52 chart spots except UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine, with UTG unopened and UTG re-raise included [REQ-002.2]
- [x] #3 Given a fixed seed, When 10,000 Advanced cards (spot and hand class) are drawn, Then none uses UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls or UTG+1 re-raise-not-mine [REQ-002.3]
- [x] #4 Given a fixed seed, When int(2**31 + 1) is drawn five times from createRandom, Then the values equal TLH Trainer's nextIntUnbiased for the same seed, so removing the rejection loop in src/core/random/random.ts fails a test (pins TASK-1.5 D-1 exact uniformity)
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #6 No new request to another origin is added [REQ-049.1]
- [x] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. DRILLABLE_SPOTS: the 52 chart spots minus the 5 unreachable at 9 seats (47, chart order)
2. drawAdvancedCard(random): spot uniform over 47, then hand class uniform over 169
3. Acceptance tests for AC#1-3; AC#4 pins int() to TLH nextIntUnbiased values

Full spec: doit/TASK-1.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-1.5 follow-up (judge J-1-01 / review MINOR: no test pinned int(n) on the rejection path).

Build: src/core/deal/advanced-deal.ts (DRILLABLE_SPOTS 47, drawAdvancedCard spot-then-hand), 4 tests + 1 pinned int() test. Gate PASS (123 lines, 3 files). SPEC-06: branch CI 47633694608 green on 2f2ccbe. SPEC-07: diff check vs a0c2077 exit 0 — no UI/e2e/CI/config/tooling/other-core change, no network API in src/core/deal; DoD#4-8 met with nothing new to check, no README change (A-7).

Step 6a: no follow-ups.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added src/core/deal/advanced-deal.ts: DRILLABLE_SPOTS (the 47 reachable spots, chart order) and drawAdvancedCard(random) (uniform spot, then uniform hand class, one seeded stream). Also pinned random int(2**31+1) to TLH nextIntUnbiased golden values so removing the rejection loop fails a test. Verified: lint, typecheck, npm test (19 files, 86 tests, 100% lines), test:tooling (19), judge PASS 7/7, review round 1 with no findings, all mutation probes caught, CI green. Assumptions to review: A-1..A-7 (SEATS reused, no filter params, 10k-draw test in normal suite); Q-1 hand class uniform over 169 was auto-accepted in autopilot, not by the user. Risks: none; no UI. REQ-026 edge-favouring is left to TASK-7.11.
<!-- SECTION:FINAL_SUMMARY:END -->
