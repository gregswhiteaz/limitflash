---
id: TASK-3.13
title: Decide whether the five tier definitions should match the chart exactly
status: Done
assignee: []
created_date: '2026-12-06T20:16:00Z'
updated_date: '2026-12-08T14:52:00Z'
labels:
  - follow-up
  - spike
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.1
references:
  - doc-28
parent_task_id: TASK-3
priority: medium
type: task
ordinal: 107000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Raised by TASK-3.1 review and judge. The fixed REQ-004.8 tier definitions (src/core/tier/tier.ts TIER_DEFINITIONS, shown word for word in lesson 1 and later in TASK-6.6) don't all match the bundled chart: 'Trash: folds everywhere' is wrong for 105 trash cells that call at BB behind limpers (e.g. 72o, Q7s); 'Playable: opens from the middle seats' is arguably loose, since A9s, KTs and KQo first open at UTG+1 (Early). This is a requirements-level wording choice for the user, so it is a spike.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the definition/chart mismatches listed in this task, When the user reviews them, Then the user's decision (keep the REQ-004.8 wording, or the new wording for each affected tier) is recorded in this task's notes and, if changed, in requirements.md REQ-004.8
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision (user, 2026-12-08; doit/TASK-3.13/qa.md): Trash becomes "folds outside the big blind" (all 96 trash hands check at BB behind limpers; 9 also call in BB blind-defence). Playable keeps "opens from the middle seats" (all 21 playable hands open from MP/LJ/HJ; A9s, KTs, KQo also open at UTG+1). Premium, Strong and Speculative unchanged. requirements.md REQ-004.8 updated. Code and tests change in follow-up TASK-3.14.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Spike decided by the user: Trash's definition changes to "folds outside the big blind"; Playable and the other three tiers keep their REQ-004.8 wording. REQ-004.8 updated in requirements.md; the app text change is TASK-3.14.
<!-- SECTION:FINAL_SUMMARY:END -->
