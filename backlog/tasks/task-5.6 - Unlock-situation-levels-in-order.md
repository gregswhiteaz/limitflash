---
id: TASK-5.6
title: Unlock the next situation level at 90% accuracy on the newest level
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.11
  - TASK-1.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-32
parent_task_id: TASK-5
priority: high
type: task
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the next situation level to unlock once I reach 90% over my last 50 cards in the newest level, so that I build up from simple spots instead of facing every situation at once.

Enabler with a learner benefit: it is what lets the learner build up from simple spots instead of facing everything at once; the learner sees its effect through the level-aware dealer (TASK-5.7), the 'Level <n> unlocked' notice (E07) and Progress (E09). Levels: 1 unopened; 2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and blind-defence. Level 1 is unlocked on a fresh install. When accuracy (TASK-1.11: (Correct + Acceptable) / answered, time-outs Wrong) over the last 50 answered Advanced cards whose situation is in the newest unlocked level reaches 90.0% or more, the next level unlocks; with fewer than 50 such cards nothing unlocks. An unlocked level never locks again except after a progress reset. Pure function over the answer history (TASK-1.9 records). The 'Level <n> unlocked' notice is E07; Focus cards counting is E09/E10. The window reads Advanced and Focus answer records. Retry-flagged records and lesson practice records do not exist yet when this story is built; the stories that introduce them add their exclusion to the window and assert it there (retry: E07-S06; lesson, REQ-014.3: E03-S12).

## Requirements covered
- REQ-019 (Must): Situation levels — The app shall deal Advanced cards only from unlocked levels, unlocking levels in order.

Covers: REQ-019

## Notes
Replaying the history in time order and keeping the highest level reached makes 'never locks again' hold without storing extra state; reset clears the history (E09). If E02 stores an unlocked-level marker for speed, it must equal the replay.

Plan key: E05-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the level table, When each level's situations are listed, Then level 1 is unopened, 2 limpers, 3 raise, 4 raise-and-calls, 5 re-raise and re-raise-not-mine, 6 blind-defence-early and blind-defence; and given level 6 unlocked with its last 50 cards all Correct, Then levels 1 to 6 are unlocked and no further level exists [REQ-019.1]
- [x] #2 Given an empty answer history (fresh install), When the unlocked levels are computed, Then only level 1 is unlocked [REQ-019.2]
- [x] #3 Given level 1 is the newest unlocked level and its last 50 answered cards have 44 Correct or Acceptable (88.0%), When levels are computed, Then level 2 stays locked; and with 45 of 50 (90.0%), Then level 2 unlocks [REQ-019.3]
- [x] #4 Given level 2 is newest and the last 50 answered level-2 cards include 4 time-outs and 46 Correct (92.0%), When levels are computed, Then level 3 unlocks; and given 40 level-1 cards and 10 level-2 cards all Correct, Then level 3 stays locked [REQ-019.3]
- [x] #5 Given level 1 is newest with 49 answered cards all Correct, When levels are computed, Then no new level unlocks; and the 50th Correct card unlocks level 2 [REQ-019.4]
- [x] #6 Given level 3 was unlocked and later the last 50 level-2 and level-3 cards fall to 50% accuracy, When levels are computed, Then levels 1 to 3 remain unlocked [REQ-019.5]
- [x] #7 Given levels 1 to 4 were unlocked and then the answer history is cleared by a progress reset, When levels are computed, Then only level 1 is unlocked [REQ-019.5, REQ-019.2]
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
1. Pure module src/core/level/level.ts: levels 1-6 over situations, levelOf, newestUnlockedLevel/unlockedLevels by replaying answer history (last 50 in the newest level, >=45 correct or acceptable)
2. Acceptance + rule unit tests

Full spec: doit/TASK-5.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: pure level module (6 levels, replayed unlocks at 45/50 on the newest level), acceptance + rule tests; gate PASS (322 lines)

Follow-ups (Step 6a): AC added to TASK-7.5 (time-out boundary test, from judge J-1-01).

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
Added pure module src/core/level/level.ts: six situation levels, unlocked by replaying Advanced/Focus history; the next level unlocks when the last 50 cards of the newest level reach 90% (45/50, time-outs Wrong); levels never relock; empty history gives level 1. Verified by 11 new tests, lint/typecheck/test/tooling green, CI run 47704131526 green, review r1 no blockers, judge r1 PASS on 13 items. Assumptions A-1..A-6 to review (replay in given order, mode filter, window anywhere in history with cascade, integer threshold). Risks: callers must handle RangeError on corrupt records; SPEC-04 time-out case is weak (added as AC to TASK-7.5).
<!-- SECTION:FINAL_SUMMARY:END -->
