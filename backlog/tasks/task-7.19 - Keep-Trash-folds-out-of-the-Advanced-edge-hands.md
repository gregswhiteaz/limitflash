---
id: TASK-7.19
title: Keep Trash folds out of the Advanced edge hands
status: To Do
assignee: []
created_date: '2026-12-08T15:29:00Z'
labels:
  - follow-up
  - feature
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-7.18
parent_task_id: TASK-7
priority: medium
ordinal: 122000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: TASK-7.18 (user decision, 2026-12-08, doit/TASK-7.18/qa.md) narrowed REQ-026.1: a Trash hand that folds is never an edge hand. As first written, every hand was an edge hand in 25 of 47 spots (e.g. CO/BTN unopened, all limper spots), so the 20% obvious-fold cap did nothing there and 72o came up as often as close decisions. Change spotHands in src/core/deal/edge-hands.ts; re-pin the locked edge tests (owner TASK-7.11: edge-hands.acceptance.test.ts, and deck-edge.acceptance.test.ts / deck tests if they pin counts) to the new expected sets without dropping any assertion.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given any drillable spot, When its edge hands are computed, Then a hand is an edge hand exactly when its action is call or raise, or its tier is no weaker than one tier below the weakest tier the spot plays and it is not a folding Trash hand
- [ ] #2 Given CO unopened, When edge hands are computed, Then there are 73 edge hands and the 96 folding Trash hands are obvious folds; and UTG unopened still has 41 edge hands
- [ ] #3 Given the seeded 1,000-deck check, When Advanced decks are built, Then obvious folds stay at most 20% (rounded down) of new Advanced cards in every deck, and in CO unopened Trash folds now appear only within that share
<!-- AC:END -->
