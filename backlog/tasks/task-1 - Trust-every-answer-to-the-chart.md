---
id: TASK-1
title: Trust every answer to the chart
status: Done
assignee: []
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T13:42:00Z'
labels:
  - epic
  - dream-limit-flash
dependencies:
  - TASK-1.1
  - TASK-1.2
  - TASK-1.3
  - TASK-1.4
  - TASK-1.5
  - TASK-1.6
  - TASK-1.7
  - TASK-1.8
  - TASK-1.9
  - TASK-1.10
  - TASK-1.11
  - TASK-1.12
documentation:
  - doc-1
  - doc-2
type: feature
ordinal: 10
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Every answer, tier and grade the learner sees comes from one bundled, verified copy of TLH Trainer's full-ring chart, on a project that checks itself in one command and in CI.

Done when: every child story is Done (this epic depends on all of its stories).

Plan key: E01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The bundled chart is verified against its manifest checksum and decodes all 52 grids x 169 cells [G-1]
- [x] #2 All 169 tiers and every grade over 47 drillable spots x 169 hands x legal answers match the chart [G-1]
- [x] #3 Lint, typecheck, unit tests with coverage and e2e run with one command each and in CI on every push
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Epic closure (autopilot, 2026-12-08): epic ACs checked against done child stories and tests; full npm test 904/904 green on main; evidence in each child's story doc.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
All child stories Done; epic ACs (3) proven by the child stories' acceptance tests and the full suite (904 tests green). See child story docs for evidence.
<!-- SECTION:FINAL_SUMMARY:END -->
