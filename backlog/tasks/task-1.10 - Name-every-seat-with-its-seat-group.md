---
id: TASK-1.10
title: Name every seat with its seat group
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-18
parent_task_id: TASK-1
priority: high
type: task
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want each seat shown with its seat group, like "UTG+1 (Early)", so that I can link the exact chart seat to the early/middle/late/blinds way I think about position.

Groups: Early = UTG, UTG+1; Middle = MP, LJ, HJ; Late = CO, BTN; Blinds = SB, BB. Label format "<seat> (<group>)". The label is shown on Advanced cards (E05), Focus chooser (E10) and Progress (E09); this story provides the single mapping and formatter they use. Enabler (pure logic, no UI): the learner sees this through E03-S06, E05-S08, E06-S04, E07-S04, E09-S01; learner benefit: I can link the exact chart seat to the early/middle/late/blinds way I think about position.

## Requirements covered
- REQ-003 (Must): Seat groups — The app shall assign every seat to exactly one seat group and show it with the seat name.

Covers: REQ-003

## Notes
Seat list comes from E01-S05. The e2e check of the label on an Advanced card is E05's.

Plan key: E01-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the nine seats, When each seat's group is looked up, Then UTG and UTG+1 are Early, MP, LJ and HJ are Middle, CO and BTN are Late, SB and BB are Blinds, and every seat is in exactly one group [REQ-003.1]
- [x] #2 Given each of the nine seats, When its label is formatted, Then it reads "<seat> (<group>)", for example "UTG+1 (Early)", "HJ (Middle)", "BTN (Late)" and "BB (Blinds)" [REQ-003.2]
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
1. src/core/seat/seat-group.ts: SeatGroup ids, SEAT_GROUPS order, SEAT_GROUP_NAMES
2. seatGroupOf(seat) via a private Record<Seat, SeatGroup>
3. seatLabel(seat) -> '<seat> (<group>)'
4. Acceptance + unit tests

Full spec: doit/TASK-1.10/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
doit autopilot: paused before spec — main CI red (deploy re-run broken); fix story runs first.

Build: src/core/seat/seat-group.ts (SeatGroup, SEAT_GROUPS, SEAT_GROUP_NAMES, seatGroupOf, seatLabel). Gate PASS. SPEC-04: branch CI 47638238662 green on 20ac318. SPEC-05: diff/network check vs d9e7b33 exit 0.

Step 6a: AC#14 added to TASK-7.12 (validate stored seat group). Not tracked: SEAT_GROUP_NAMES doc comment NIT.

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
Added src/core/seat/seat-group.ts: SeatGroup, SEAT_GROUPS, SEAT_GROUP_NAMES, seatGroupOf(seat) and seatLabel(seat) (e.g. "UTG+1 (Early)"), so every seat has exactly one group (REQ-003). Verified: npm test 23 files/97 tests pass, 100% line coverage, lint and typecheck pass, judge PASS 5/5, review had one NIT (missing doc comment on SEAT_GROUP_NAMES). Review: Q-1 (lower-case group ids) was auto-accepted in autopilot; assumptions A-1..A-4 in the story doc. Follow-up: TASK-7.12 should validate a stored Focus filter group against SEAT_GROUPS.
<!-- SECTION:FINAL_SUMMARY:END -->
