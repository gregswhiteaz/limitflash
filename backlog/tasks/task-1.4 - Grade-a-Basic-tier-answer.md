---
id: TASK-1.4
title: Grade a Basic tier answer
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T07:12:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-8
parent_task_id: TASK-1
priority: high
type: task
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want my tier pick graded against the hand's chart-derived tier, so that I get partial credit only where the chart itself is borderline.

Grade = Correct when the picked tier is the hand's tier; Acceptable when one step away (in the order Premium, Strong, Playable, Speculative, Trash) and the hand is a boundary hand; Wrong when one step away and not a boundary hand; Wrong and Major when two or more steps away. A boundary hand is a hand class whose cell is borderline in at least one tier-setting spot: UTG+1 raise, UTG unopened, HJ unopened, CO unopened, BTN unopened, limpers UTG+1..BTN. Chart v1 has 20 boundary hands (for example JJ, 88, KQo, K8o; AA and 72o are not). Enabler (pure logic, no UI): the learner sees this through E04-S01, E06-S01, E07-S01; learner benefit: I get partial credit only where the chart itself is borderline.

## Requirements covered
- REQ-004 (Must): Tiers derived from the chart — The app shall assign each of the 169 hand classes exactly one tier computed from the chart by the rules in this requirement.
- REQ-007 (Must): Grading a Basic answer — When the user picks a tier on a Basic card, the app shall grade it against the hand's tier.

Covers: REQ-004, REQ-007

## Notes
Return a grade object {grade: 'correct'|'acceptable'|'wrong', major: boolean} shared with Advanced grading (E01-S08) so feedback (E06) and records (E01-S10) use one shape.

Plan key: E01-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given chart version 1, When boundary hands are computed from the tier-setting spots of REQ-004.1-REQ-004.4, Then they are exactly the hand classes borderline in at least one of those spots (20 hands, matching the golden list: JJ, 88 and K8o are included; AA and 72o are not) [REQ-004.7]
- [x] #2 Given AA (Premium), When the learner picks Premium, Then the grade is Correct and not Major [REQ-007.1]
- [x] #3 Given JJ (Premium, boundary hand), When the learner picks Strong, Then the grade is Acceptable [REQ-007.2]
- [x] #4 Given K8o (Trash, boundary hand), When the learner picks Speculative, Then the grade is Acceptable [REQ-007.2]
- [x] #5 Given AA (Premium, not a boundary hand), When the learner picks Strong, Then the grade is Wrong and not Major [REQ-007.3]
- [x] #6 Given AA, When the learner picks Playable, Then the grade is Wrong and Major; and given JJ (boundary), When the learner picks Playable, Then the grade is also Wrong and Major [REQ-007.4]
- [x] #7 Given all 169 hand classes x 5 tiers, When every pick is graded (property test), Then exactly one pick per hand is Correct, Acceptable occurs only one step away on boundary hands, and Major occurs exactly when the pick is two or more steps away [REQ-007.1, REQ-007.2, REQ-007.3, REQ-007.4]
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
1. src/core/grade/grade.ts: isBoundaryHand/boundaryHands via TIER_SETTING_SPOTS, gradeBasic by tier distance
2. Golden 20 boundary hands; exhaustive 845-case totals
3. Synthetic-chart unit tests incl. borderline-only-in-other-spots hands

Full spec: doit/TASK-1.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-1.3: import TIER_SETTING_SPOTS from src/core/tier/tier.ts instead of restating the 11 tier-setting spots.

Build: src/core/grade (isBoundaryHand, boundaryHands, gradeBasic; Grade union), 20 golden boundary hands, 845-case totals; gate PASS. DoD#4/#5/#7/#8 met trivially: no UI, e2e, .github, package or README change.

Step 6a: no new tasks; MINOR/NIT noted on TASK-1.8 (same file).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added pure module src/core/grade/grade.ts: boundary hands (REQ-004.7; chart v1 has exactly 20, matching a golden list) and gradeBasic (Correct on exact match, Acceptable for a one-step miss on a boundary hand, else Wrong, Major at two or more steps off). Verified by 11 new tests, including an exhaustive 169x5 loop; 43 tests, lint, typecheck, 24 e2e and CI all green; judge PASS round 1, review no blocking findings. Assumptions A-1..A-7 (file location, lowercase grade ids with discriminated union, optional chart parameter, RangeError on unknown tier) are listed in the doc for review. Follow-ups: pin tier-check-before-hand-lookup order in a test (MINOR) and rename `p` (NIT), both for TASK-1.8.
<!-- SECTION:FINAL_SUMMARY:END -->
