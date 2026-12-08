---
id: TASK-5.7
title: Deal Advanced cards only from the levels I have unlocked
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-5.4
  - TASK-5.2
  - TASK-5.3
  - TASK-5.5
  - TASK-5.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-41
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 37000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want each Advanced card dealt from a drillable spot in a level I have unlocked, so that I only face situations I am ready for and never an impossible UTG spot.

Level-aware dealer: given the unlocked levels (TASK-5.6) and the seeded random source (TASK-1.6), pick a spot from the 47 drillableSpots whose situation is in an unlocked level, a hand class, the concrete deal (TASK-5.8) and the prior action from TASK-5.8 (unopened) or TASK-5.2, TASK-5.3, TASK-5.4, TASK-5.5. The Advanced drill screen uses it in place of TASK-5.8's unopened-only dealing. Deck composition and new-card mix (which hand/spot is due) are E07's; this dealer is the building block they call.

## Requirements covered
- REQ-002 (Must): Drillable spots and seats — The app shall deal Advanced cards only at a 9-handed table and only in the 47 drillable spots.
- REQ-019 (Must): Situation levels — The app shall deal Advanced cards only from unlocked levels, unlocking levels in order.
- REQ-048 (Should): Testable pure logic — The app shall keep chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery and rank in pure modules with no DOM or storage imports.

Covers: REQ-002, REQ-019, REQ-048

## Notes
Keep one dealer with an optional {group, level} filter so the Focus drill (E10) reuses the same drillable-spot and level rules.

Plan key: E05-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install (only level 1 unlocked) and a fixed seed, When the learner is dealt 50 Advanced cards on the drill screen and 10,000 more are dealt in a property test, Then every card is in an unopened spot [REQ-019.2, REQ-019.1]
- [x] #2 Given levels 1 to 3 are unlocked and a fixed seed, When 10,000 Advanced cards are dealt, Then every card's situation is unopened, limpers or raise, and each of the three occurs [REQ-019.1]
- [x] #3 Given all six levels are unlocked and a fixed seed, When 10,000 Advanced cards are dealt, Then all 8 situations occur and no card uses one of the 5 excluded spots (UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls, UTG+1 re-raise-not-mine) [REQ-019.1, REQ-002.3]
- [x] #4 Given level 1's last 50 counted answers reach 45 Correct (90.0%), When the next 1,000 Advanced cards are dealt with a fixed seed, Then limpers cards occur and no card is in a level-3 to level-6 situation [REQ-019.1, REQ-019.3]
- [x] #5 Given the same seed twice, When 100 Advanced cards are dealt each time, Then the spots, hand classes, suits and prior actions are identical [REQ-048.3]
- [x] #6 Given levels unlocked so raise and raise-and-calls cards are dealt, When the shared layout sweep measures an Advanced card with the longest action line (e.g. 'UTG raises, UTG+1 calls, HJ calls. You're on the BTN.'), Then the drill card fits 375 x 667 without vertical scrolling and no width from 320 to 1440 px scrolls sideways [REQ-047.2, REQ-047.3]
- [x] #7 Given levels unlocked so re-raise cards are dealt, When the shared layout sweep measures a BB re-raise card with three limpers (three seats each showing two markers, e.g. 'UTG limps, MP limps, SB completes, you raise, MP re-raises. You're on the BB.'), Then the drill card fits 375 x 667 without vertical scrolling and no width from 320 to 1440 px scrolls sideways [REQ-047.2, REQ-047.3]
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
1. Pure level-deal module: dealableSpots({levels, group?, level?}) and dealLevelCard (uniform over unlocked drillable spots, identical to dealAdvancedCard at level 1)
2. StoredAnswersContext from StorageGate (read-only); AdvancedDrill deals by unlockedLevels(answers)
3. Acceptance + rules tests (10,000-card, 30_000 ms timeouts); two layout-sweep states for the longest lines; README
4. Gates

Full spec: doit/TASK-5.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-5.2 follow-up: raise cards (longer action lines) aren't reachable in the app or swept until this story deals them.

AC#7 added from TASK-5.3 follow-up (BB re-raise card is the longest line / most markers).

Build: pure level-deal module (dealableSpots/dealLevelCard, optional group/level filter); StoredAnswersContext from StorageGate; AdvancedDrill deals by unlocked levels; two layout-sweep states; README; gate PASS. Spec said the BB re-raise fixture line is 84 chars; it is 83 (test pins 83).

Follow-up: TASK-7.15 AC#4 added (refresh unlocked levels after in-session answers).

TASK-1.17 (autopilot): locked AdvancedDrill.levels.test.tsx 50-card loop got the bare 30_000 timeout (5.9 s on CI); no assertion changed.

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
The Advanced drill now deals each card from a spot in a level the user has unlocked, through a new pure dealer dealLevelCard(random, unlocked, filter?) with an optional {group, level} filter for Focus. Levels are replayed from the answers loaded at launch via a read-only StoredAnswersContext in StorageGate (Q-1 option a, auto-accepted). A fresh install still deals unopened spots only. Two layout-sweep states cover the longest raise line and the BB re-raise with three limpers. Verified: npm test, e2e, lint and typecheck pass; judge round 1 PASS; code and security reviews clean. Assumptions to review: Q-1 and A-1 (sweep cards use the longest real lines, not the ACs' examples). Follow-up: levels do not refresh after in-session answers, tracked as TASK-7.15 AC#4.
<!-- SECTION:FINAL_SUMMARY:END -->
