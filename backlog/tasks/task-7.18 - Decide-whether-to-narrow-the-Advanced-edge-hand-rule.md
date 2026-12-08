---
id: TASK-7.18
title: Decide whether to narrow the Advanced edge-hand rule
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T09:07:00Z'
updated_date: '2026-12-08T15:46:00Z'
labels:
  - dream-limit-flash
  - follow-up
  - spike
milestone: m-2
dependencies:
  - TASK-7.11
references:
  - doc-110
parent_task_id: TASK-7
priority: low
ordinal: 120000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spike from TASK-7.11 Q-5 (doc-110). REQ-026's literal edge rule (call/raise, or the weakest tier the spot plays, or one tier weaker) makes every hand an edge hand in 21 of 47 spots (25 counting re-raise spots), including CO and BTN unopened, so the 20% obvious-fold cap changes nothing there. Narrowing the rule is a requirement change and needs the user's decision.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The user decides whether to keep REQ-026's edge rule as written or narrow it (and how), and the decision is recorded in this task and in the requirements if changed
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision (user, 2026-12-08; doit/TASK-7.18/qa.md): edge hands keep REQ-026.1's 'weakest tier or one tier weaker' rule, but a folding Trash hand is never an edge hand. Effect: all-edge spots 25 -> 11 of 47 (the rest are spots where nearly every hand plays); tight spots unchanged (UTG unopened 41). REQ-026.1 updated in requirements.md. Code change in follow-up TASK-7.19.

Correction (TASK-7.19 Q-1, user 2026-12-08): applied literally the rule gives 10 all-edge spots, not 11 — BB blind-defence's 87 folding Trash hands are obvious folds (82 edge / 87 folds).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Spike decided by the user: REQ-026.1 narrowed so a folding Trash hand is never an edge hand (all-edge spots 25 -> 11 of 47; tight spots unchanged). Requirements updated; the code change is TASK-7.19.
<!-- SECTION:FINAL_SUMMARY:END -->
