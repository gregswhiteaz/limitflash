---
id: TASK-9.3
title: Reach the Solid and Casino-ready ranks
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-9.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-78
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 58000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to reach Casino-ready only when my recent Advanced play meets the full rule, so that I know my preflop play is ready for a casino table (G-2).

REQ-031.4 Solid: Regular met, all 6 levels unlocked and accuracy >= 90.0% over the last 200 Advanced cards. REQ-031.5 Casino-ready: Solid met, accuracy >= 95.0% over the last 200 Advanced cards, each of the 8 drillable situations (unopened, limpers, raise, raise-and-calls, re-raise, re-raise-not-mine, blind-defence-early, blind-defence) appears in those 200 cards, and no Major error in the last 100 Advanced cards. Raw-ratio comparison; retry records excluded. Extends E09-S04's rank function; Progress shows the resulting rank.

## Requirements covered
- REQ-031 (Must): Readiness rank — The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.

Covers: REQ-031

## Notes
Unlocking level 6 needs at least 250 Advanced cards, so Solid always has 200 Advanced cards to measure.

Plan key: E09-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given Regular is met and all 6 levels are unlocked, When the last 200 Advanced cards have 180 Correct or Acceptable (90.0%), Then the rank is Solid; and with 179 of 200 (89.5%), Then it is Regular [REQ-031.4]
- [x] #2 Given Regular is met, levels 1 to 5 are unlocked and the last 200 Advanced cards are all Correct, When the rank is computed, Then it is Regular [REQ-031.4]
- [x] #3 Given Solid is met, the last 200 Advanced cards hold all 8 situations and no Major error is in the last 100, When those 200 cards have 190 Correct or Acceptable (95.0%), Then the rank is Casino-ready and Progress shows "Casino-ready"; and with 189 of 200 (94.5%), Then it is Solid [REQ-031.5]
- [x] #4 Given Solid is met and the last 200 Advanced cards are 196 Correct with no Major error but include no blind-defence-early card, When the rank is computed, Then it is Solid [REQ-031.5]
- [x] #5 Given Solid is met and the last 200 Advanced cards are 196 Correct and hold all 8 situations, When the single Major error is the 100th most recent Advanced card, Then the rank is Solid; and when it is the 101st most recent, Then the rank is Casino-ready [REQ-031.5]
- [x] #6 Given Casino-ready is met except that a retry-flagged answer with a Major error is among the last 100 answers, When the rank is computed, Then it is Casino-ready [REQ-031.5]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 Unit tests cover every threshold edge of Solid and Casino-ready (89.5%/90.0%, 94.5%/95.0%, 7/8 situations, Major at the 100th/101st most recent card, 5/6 levels) [REQ-031.4, REQ-031.5]
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. rank.ts: condition kinds 'situations' and 'no-major'; Solid and Casino-ready rules as data; optional major on RankAnswer
2. Re-pin rank.test.ts (owner TASK-9.2), additive only
3. Acceptance tests (AC#1-6) incl. Progress shows Casino-ready; README
4. Gates

Full spec: doit/TASK-9.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: no questions; A-1..A-4 in spec. Re-pin of TASK-9.2 rank.test.ts (additive).

Build: Solid and Casino-ready rules (situations and no-major condition kinds, optional major on RankAnswer), rank.test.ts additive re-pins + SPEC-07 test, acceptance tests, README; gate PASS.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-9.11 Q-2 (auto-accepted): Focus answers now count as Advanced; this story's unit tests re-pinned (Focus noise records marked retry, isAdvancedCard(focus) expects true); no assertion dropped.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Solid and Casino-ready ranks now computed from the last 200 Advanced cards (accuracy, 8 situations, no Major in last 100); Progress shows the rank. Verified: judge r1 PASS 11/11, Chromium e2e with axe 0 violations, 1,500-history holdout matched incl. 200th/201st card edge and time-out not Major. Assumptions A-1 to A-4 to review (window semantics, Major = major flag, no sweep change, literal 8 situations). Risk: situations window edge not repo-tested (MINOR, proven in holdout). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
