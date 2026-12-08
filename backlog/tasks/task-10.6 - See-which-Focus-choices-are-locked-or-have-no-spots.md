---
id: TASK-10.6
title: See which Focus choices are locked or have no spots
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.1
  - TASK-10.7
  - TASK-1.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-119
parent_task_id: TASK-10
priority: medium
type: feature
ordinal: 102000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want Focus choices I cannot drill shown disabled with the reason, so that I never start a Focus drill that cannot deal a card.

REQ-020.2: locked levels (E05-S06) are shown disabled. REQ-020.3: a seat group and level combination with no drillable spot is disabled with the note "No spots". With chart v1's 47 drillable spots the empty combinations are Early + level 4, Early + level 6, Middle + level 6, Late + level 6, Blinds + level 3 and Blinds + level 4; every other combination (including Any group, and Any unlocked level) has spots. Compute emptiness from the drillable-spot list (E01-S05), never a hard-coded table. REQ-020.5: a combination that is both locked and has no drillable spot shows "No spots", disabled.

## Requirements covered
- REQ-020 (Should): Focus drill — When the user starts a Focus drill, the app shall deal Advanced cards only from the chosen seat group and situation level.

Covers: REQ-020

Plan key: E10-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given levels 1 and 2 are unlocked, When the learner opens the Focus drill chooser, Then levels 1 and 2 can be chosen and levels 3, 4, 5 and 6 are shown disabled and cannot be chosen [REQ-020.2]
- [x] #2 Given all six levels are unlocked, When the learner chooses each seat group in turn, Then exactly Early + level 4, Early + level 6, Middle + level 6, Late + level 6, Blinds + level 3 and Blinds + level 4 are disabled with the note "No spots", and the other 24 group and level combinations can be chosen [REQ-020.3]
- [x] #3 Given all six levels are unlocked, When the seat group is Any, Then every level 1 to 6 and Any unlocked level can be chosen and no "No spots" note is shown [REQ-020.3]
- [x] #4 Given all six levels are unlocked and level 6 is chosen with Blinds, When the learner changes the seat group to Early, Then level 6 shows "No spots" and no Focus drill can be started with Early and level 6 [REQ-020.3]
- [x] #5 Given levels 1 to 5 are unlocked, When the learner chooses Early, Then level 6 (locked and with no Early spot) is disabled with the note "No spots" [REQ-020.5, REQ-020.3, REQ-020.2]
- [x] #6 Given only level 1 is unlocked, When any seat group is chosen with Any unlocked level, Then the combination can be started [REQ-020.2, REQ-020.3]
- [x] #7 Given the drillable-spot list, When the chooser's empty combinations are computed, Then they equal the group and level pairs with zero drillable spots in that list [REQ-020.3]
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
1. focus-filter: focusLevelState(unlocked, group, level) and emptyFocusCombinations() from the drillable-spot list
2. FocusDrill: disabled radios; 'No spots' notes; shared locked note; aria-describedby
3. Re-pin TASK-10.7/10.1 locked lines (Q-3); jsdom acceptance; core acceptance; one sweep entry; README

Full spec: doit/TASK-10.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-10.6/qa.md.

Q-4 auto-accepted (builder blocked.json): re-pin TASK-10.7 lines 152-154 to Late + Level 1.

Build: focusLevelState/emptyFocusCombinations from the drillable-spot list; Focus Level radios disabled when locked or empty; per-level 'No spots' notes and one shared locked note, linked via aria-describedby; re-pins per Q-3/Q-4; one sweep entry; README. Start bottom 568/625 at 375x667. Gate PASS.

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Focus Level radios are now disabled when the level is locked or has no drillable spots. Empty levels get a 'No spots' note and locked levels share one note, both linked by aria-describedby. State is computed from DRILLABLE_SPOTS. Verified: judge r1 PASS 11/11 with a real-browser holdout over all 30 pairs, review r1 had 1 NIT, branch CI green, Start button bottom at 568 px of 625 px at 375x667. Review assumptions A-1..A-4 and decisions Q-1..Q-4 (two locked tests from TASK-10.7 and one from TASK-10.1 were re-pinned, no assertions dropped). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
