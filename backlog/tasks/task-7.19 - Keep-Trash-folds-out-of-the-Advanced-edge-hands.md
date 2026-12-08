---
id: TASK-7.19
title: Keep Trash folds out of the Advanced edge hands
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T15:29:00Z'
updated_date: '2026-12-08T15:55:00Z'
labels:
  - follow-up
  - feature
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-7.18
documentation:
  - doc-123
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
- [x] #1 Given any drillable spot, When its edge hands are computed, Then a hand is an edge hand exactly when its action is call or raise, or its tier is no weaker than one tier below the weakest tier the spot plays and it is not a folding Trash hand
- [x] #2 Given CO unopened, When edge hands are computed, Then there are 73 edge hands and the 96 folding Trash hands are obvious folds; and UTG unopened still has 41 edge hands
- [x] #3 Given the seeded 1,000-deck check, When Advanced decks are built, Then obvious folds stay at most 20% (rounded down) of new Advanced cards in every deck, and in CO unopened Trash folds now appear only within that share
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. spotHands: a folding Trash hand is never an edge hand (edge-hands.ts)
2. Re-pin TASK-7.11 edge tests (oracle, CO unopened 73/96, BTN 73) and add an all-47-spots oracle check
3. 1,000-deck check asserts CO-unopened Trash folds count against the 20% cap
4. Re-pin deck-rules.test.ts counts (8 unopened spots with folds; 10 all-edge spots)
5. README edge-rule clause

Full spec: doit/TASK-7.19/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Unlocked TASK-7.11 edge-hands.acceptance.test.ts and deck-edge.acceptance.test.ts for re-pins (Q-1).

Build: spotHands treats a folding Trash hand as an obvious fold; TASK-7.11 edge tests re-pinned (CO unopened 73/96, BTN 73, BB blind-defence 82/87) plus an all-47-spots oracle check; 1,000-deck check now asserts CO-unopened Trash folds count against the 20% cap; deck-rules counts 8 and 10; README updated; npm test 905 passed; gate PASS
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Applied TASK-7.18's decision: a folding Trash hand is never an Advanced edge hand. The change is one predicate line in spotHands, so these hands now fall under the 20% obvious-fold cap. CO unopened is 73 edge / 96 folds (was 169 / 0) and UTG unopened stays at 41. Q-1 (user): folding Trash hands are also obvious folds in BB blind-defence, giving 10 all-edge spots, which corrects the 11 in TASK-7.18. Two TASK-7.11 locked tests were unlocked and re-pinned, and deck-rules counts and the README were updated. Verified: npm test 905 passed, e2e 648 passed, lint and typecheck clean, judge round 1 PASS, and a mutation check shows the tests catch a revert. Assumptions A-1 to A-4 are in the story doc for review. Risks: none. Two NITs (SPEC-05 oracle cannot catch a revert; README line wrap) are not tracked. Doc: doc-123.
<!-- SECTION:FINAL_SUMMARY:END -->
