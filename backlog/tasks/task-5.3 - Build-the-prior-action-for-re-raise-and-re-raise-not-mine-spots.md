---
id: TASK-5.3
title: Drill re-raise and re-raise-not-mine spots with a realistic story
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
  - doc-37
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 34000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a realistic story of a re-raise before my decision, so that I practise facing a re-raise exactly as the chart spot describes.

re-raise, UTG to SB: the learner raised first in, one later seat re-raised, every other seat folded, and the action is back on the learner (SB: the BB re-raises). re-raise, BB: 1 to 3 seats limped, the BB raised, one limper re-raised, the other limpers folded, action back on the BB. re-raise-not-mine: one seat before the learner raised and a later seat before the learner re-raised; the learner has not acted. Drillable re-raise-not-mine spots: MP to BB (47 drillable spots; UTG and UTG+1 re-raise-not-mine are excluded, so the generator never receives them). Each family is added to the Advanced drill screen built in TASK-5.8/S09, so the learner sees these cards rendered as soon as this story is done (the level-aware dealer TASK-5.7 decides when they are dealt in normal play).

## Requirements covered
- REQ-016 (Must): Advanced card — While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.
- REQ-017 (Must): Concrete prior action per situation — When the app builds an Advanced card, the app shall generate a random prior action that matches the card's situation.

Covers: REQ-016, REQ-017

## Notes
Re-raise for UTG: the learner's own raise is the first action, so the excluded UTG spots are never needed.

Plan key: E05-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given each re-raise spot from UTG to SB and a fixed seed, When 10,000 prior actions are generated, Then the learner raised first in, exactly one later seat re-raised, every other seat folded, and the next to act is the learner [REQ-017.5]
- [x] #2 Given the BB re-raise spot and a fixed seed, When 10,000 prior actions are generated, Then 1 to 3 seats limped, the BB raised, exactly one of those limpers re-raised, the other limpers folded, and the next to act is the BB [REQ-017.5]
- [x] #3 Given each drillable re-raise-not-mine spot (MP to BB) and a fixed seed, When 10,000 prior actions are generated, Then one seat before the learner raised, a later seat before the learner re-raised, and the learner has not acted [REQ-017.6]
- [x] #4 Given a fixed seed, When 10,000 prior actions are generated for each of the re-raise and re-raise-not-mine situations across their drillable spots, Then the classifier returns the card's situation for every one [REQ-017.9, REQ-017.5, REQ-017.6]
- [x] #5 Given a fixed seed, When 50 re-raise and 50 re-raise-not-mine cards are generated and each is shown on the Advanced drill screen, Then the raise and re-raise seats show their markers and the text reads "You raise, <seat> re-raises. You're on the <seat>." for UTG to SB re-raise, the limps then "you raise, <seat> re-raises. You're on the BB." for BB re-raise (TASK-5.9 Q-2 wording), and "<seat> raises, <seat> re-raises. You're on the <seat>." for re-raise-not-mine [REQ-017.5, REQ-017.6, REQ-016.4]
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
1. priorActionFor builds re-raise stories (UTG–SB, BB with limpers) and re-raise-not-mine (MP–BB) via private helpers in advanced-card.ts, draws per D-4
2. Acceptance tests: advanced-card.reraise.test.ts (AC#1–4, 10,000 draws each, 30_000 ms timeouts) and AdvancedDrill.reraise.test.tsx (AC#5)
3. Unit tests for rules, seeds, shape coverage, distributions; README paragraph
4. Gates: lint, typecheck, coverage, no network

Full spec: doit/TASK-5.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#5 reworded (doit Q-2, auto-accepted): BB re-raise line keeps the limps before 'you raise', as approved in TASK-5.9 Q-2 and asserted by AdvancedDrill.actions.test.tsx:242.

Build: re-raise (UTG–SB, BB with limpers) and re-raise-not-mine stories in priorActionFor; acceptance + rules + DOM tests; README; gate PASS

Follow-up: TASK-5.7 AC#7 added (layout fit for a 3-limper BB re-raise card).

TASK-5.11 Q-2 (auto-accepted): advanced-card-reraise-rules.test.ts:55 mirror draw now uses reRaiseHands(seat) for re-raise spots; all assertions kept.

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
Added re-raise (UTG-BB) and re-raise-not-mine (MP-BB) prior-action stories to priorActionFor, so dealAdvancedCard deals full cards the classifier reads back as the right situation and the Advanced card view draws. Verified: 10,000 draws per spot/situation, 100 cards rendered in happy-dom, 266 unit tests, 132 e2e, lint/typecheck clean, judge PASS. Review assumptions: uniform draws (Q-1 a), AC#5 reworded for the BB limp-line form (Q-2). Routed drill still deals unopened only until TASK-5.7, which gained AC#7 (BB re-raise card layout fit).
<!-- SECTION:FINAL_SUMMARY:END -->
