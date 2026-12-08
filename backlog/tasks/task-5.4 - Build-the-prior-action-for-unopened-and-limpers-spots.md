---
id: TASK-5.4
title: Drill limpers spots with a realistic limp story before my seat
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-5.9
  - TASK-5.1
  - TASK-1.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-38
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 35000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a realistic limp story before my seat when the pot is unraised, so that each card feels like a real table and still matches the chart spot.

limpers: 1 to 3 seats before the learner call the big blind, no seat raises, the rest fold; UTG+1 can only have UTG limp, MP at most 2 limpers. For BB, an SB completion counts as one of the 1 to 3 limpers, so the SB alone completing is a valid BB limpers card. All random choices through TASK-1.6's seeded source. Each family is added to the Advanced drill screen built in TASK-5.8/S09, so the learner sees these cards rendered as soon as this story is done (the level-aware dealer TASK-5.7 decides when they are dealt in normal play). The unopened prior action is built in TASK-5.8.

## Requirements covered
- REQ-016 (Must): Advanced card — While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.
- REQ-017 (Must): Concrete prior action per situation — When the app builds an Advanced card, the app shall generate a random prior action that matches the card's situation.

Covers: REQ-016, REQ-017

## Notes
Extend TASK-5.8's prior-action list model; do not create a second structure.

Plan key: E05-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given each drillable limpers spot (UTG+1 to BB) and a fixed seed, When 10,000 prior actions are generated, Then each has between 1 and 3 seats before the learner calling the big blind (never more than the seats available, so exactly 1 for UTG+1), no raise, and every other seat before the learner folds [REQ-017.2]
- [x] #2 Given the BB limpers spot and a fixed seed, When 10,000 prior actions are generated, Then the SB either completes or folds, both outcomes occur, an SB completion counts as one of the 1 to 3 limpers, and a card where the SB alone completes occurs [REQ-017.2]
- [x] #3 Given a fixed seed, When 10,000 prior actions are generated for the limpers situation across its drillable spots (UTG+1 to BB), Then the classifier returns limpers for every one [REQ-017.9, REQ-017.2]
- [x] #4 Given a fixed seed, When 50 limpers cards are generated and each is shown on the Advanced drill screen, Then every limper's seat shows a limp (or SB complete) marker and the text lists those limps in acting order and ends "You're on the <seat>." [REQ-017.2, REQ-016.4]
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
1. Private limpRound helper (extracted from bbReRaiseStory) and limpers story in priorActionFor; draws per D-4
2. Acceptance tests: advanced-card.limpers.test.ts (AC#1–3, 10,000 draws, 30_000 ms timeouts) and AdvancedDrill.limpers.test.tsx (AC#4)
3. Unit rules tests; re-pin one TASK-5.8 locked assertion (Q-2); update unbuilt lists; README
4. Gates

Full spec: doit/TASK-5.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: limpers stories via shared limpRound helper (also used by BB re-raise, same draws); acceptance, rules and DOM tests; TASK-5.8 assertion re-pinned (Q-2); README; gate PASS

TASK-5.5 notes updated: plan the re-pin of unbuilt-situation assertions once blind-defence is built.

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
Added the limpers branch to priorActionFor: a private limpRound gives 1-3 limpers (an SB limp before the BB is complete) and folds for the other seats, with no raise. bbReRaiseStory now shares that helper with identical draws. The routed drill still deals unopened cards (TASK-5.7). Verified: 275 unit tests pass, e2e, lint and typecheck pass, judge round 1 PASS, code review clean. Assumptions to review: Q-1 (a) uniform limper draws; Q-2 re-pin of one locked TASK-5.8 assertion (CO limpers changed to BB blind-defence). Risk: none known. TASK-5.5 notes cover re-pinning the unbuilt-situation assertions.
<!-- SECTION:FINAL_SUMMARY:END -->
