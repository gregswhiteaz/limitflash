---
id: TASK-5.5
title: Drill blind-defence spots with a realistic raise into my blind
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
  - doc-39
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a realistic single raise into my blind in blind-defence spots, so that I practise defending the blinds against early and late raisers.

blind-defence-early: the learner is SB or BB facing a single raise from UTG, UTG+1, MP or LJ; every other seat before the learner folds (no limpers, no callers). blind-defence: SB or BB facing a single raise from HJ, CO, BTN or (BB only) SB; every other seat before the learner folds (no limpers, no callers). Each family is added to the Advanced drill screen built in TASK-5.8/S09, so the learner sees these cards rendered as soon as this story is done (the level-aware dealer TASK-5.7 decides when they are dealt in normal play).

## Requirements covered
- REQ-016 (Must): Advanced card — While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.
- REQ-017 (Must): Concrete prior action per situation — When the app builds an Advanced card, the app shall generate a random prior action that matches the card's situation.

Covers: REQ-016, REQ-017

Plan key: E05-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the SB and BB blind-defence-early spots and a fixed seed, When 10,000 prior actions are generated, Then exactly one seat raises, the raiser is UTG, UTG+1, MP or LJ, each of the four appears, and every other seat before the learner folds (no limp, no call) [REQ-017.7]
- [x] #2 Given the SB blind-defence spot and a fixed seed, When 10,000 prior actions are generated, Then exactly one seat raises, the raiser is HJ, CO or BTN, and every other seat before the learner folds (no limp, no call) [REQ-017.8]
- [x] #3 Given the BB blind-defence spot and a fixed seed, When 10,000 prior actions are generated, Then exactly one seat raises, the raiser is HJ, CO, BTN or SB, each of the four appears, and every other seat before the learner folds (no limp, no call) [REQ-017.8]
- [x] #4 Given a fixed seed, When 10,000 prior actions are generated for each of the blind-defence-early and blind-defence situations, Then the classifier returns the card's situation for every one [REQ-017.9, REQ-017.7, REQ-017.8]
- [x] #5 Given a fixed seed, When 50 blind-defence-early and 50 blind-defence cards are generated and each is shown on the Advanced drill screen, Then only the raiser's seat shows a raise marker, every other seat before the learner shows a fold marker, and the text reads "<raiser> raises. You're on the <SB or BB>." [REQ-017.7, REQ-017.8, REQ-016.4]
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
1. Private blindDefenceStory (uniform raiser pick, rest fold) in priorActionFor; exhaustive switch retires the no-prior-action branch
2. Acceptance tests: advanced-card.blind-defence.test.ts (AC#1–4, 30_000 ms timeouts) and AdvancedDrill.blind-defence.test.tsx (AC#5)
3. Unit rules tests; re-pin TASK-5.8 locked assertion (Q-2) and the unbuilt lists; README
4. Gates

Full spec: doit/TASK-5.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-5.4 spec: blind-defence and blind-defence-early are the last unbuilt situations. The unbuilt-situation assertions (src/core/deal/advanced-card.test.ts:123-125, locked by TASK-5.8, plus the unbuilt lists in advanced-card-raise-rules, -reraise-rules and -limpers-rules tests) will have nothing left to point at; plan a re-pin to another error path (e.g. an excluded spot) without dropping any check.

Build: blind-defence(-early) stories via blindDefenceStory; exhaustive switch retires 'No prior action yet'; TASK-5.8 assertion re-pinned (Q-2); unbuilt lists re-pinned to non-blind seats; README; gate PASS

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
Blind-defence(-early) prior actions are now generated: one uniformly drawn raiser (UTG-LJ early; HJ/CO/BTN for SB, plus SB for BB, late), all other earlier seats fold. Classifier round-trips every story and the drill card shows one raise marker and the line. Changes are in advanced-card.ts only, plus tests and README. Verified: 285 unit and 132 e2e passed, lint and typecheck clean, 99.63% coverage, judge PASS round 1, review clean. Assumptions to review: Q-1 uniform raiser draw; Q-2 one locked TASK-5.8 assertion re-pinned (message and title), plus three unbuilt lists re-pinned with the same check counts. Risk: the routed drill still deals unopened cards only until TASK-5.7.
<!-- SECTION:FINAL_SUMMARY:END -->
