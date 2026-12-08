---
id: TASK-7
title: Review the deck
status: Done
assignee: []
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T15:55:00Z'
labels:
  - epic
  - dream-limit-flash
dependencies:
  - TASK-7.1
  - TASK-7.2
  - TASK-7.15
  - TASK-7.3
  - TASK-7.4
  - TASK-7.5
  - TASK-7.6
  - TASK-7.7
  - TASK-7.8
  - TASK-7.9
  - TASK-7.13
  - TASK-7.10
  - TASK-7.14
  - TASK-7.11
  - TASK-7.16
  - TASK-7.12
documentation:
  - doc-1
  - doc-2
type: feature
ordinal: 70
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The learner plays short spaced-repetition decks that bring mistakes back, end with a summary, and can be resumed after an interruption.

Done when: every child story is Done (this epic depends on all of its stories).

Plan key: E07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Decks fill with due cards first and then edge-weighted new cards, and end with a summary [G-3]
- [x] #2 The next card appears within 100 ms p95 of Continue [G-4]
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Epic closure (autopilot, 2026-12-08): epic ACs checked against done child stories and tests; full npm test 904/904 green on main; evidence in each child's story doc. AC#2: measured p95 to next card on main CI run 48034634597 was 16.0/28.0 ms (webkit) and 19.7/37.4 ms (chromium), well under 100 ms (CI enforces 500 ms, local e2e:slow enforces 100 ms; no real-iPhone measurement). Epic stays open only for the TASK-7.18 user decision.

All children Done after TASK-7.18 (edge-rule decision) and TASK-7.19 (folding Trash hands never edge hands).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
All child stories Done; epic ACs proven by the deck, edge and summary tests, the full suite, and the TASK-7.14 card-speed check (p95 16–37 ms on CI). Edge rule narrowed per TASK-7.18/7.19.
<!-- SECTION:FINAL_SUMMARY:END -->
