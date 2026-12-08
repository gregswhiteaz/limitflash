---
id: TASK-2
title: Launch and choose
status: Done
assignee: []
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T14:27:00Z'
labels:
  - epic
  - dream-limit-flash
dependencies:
  - TASK-2.1
  - TASK-2.2
  - TASK-2.3
  - TASK-2.4
  - TASK-2.5
  - TASK-2.6
  - TASK-2.7
  - TASK-2.8
  - TASK-2.9
  - TASK-2.15
  - TASK-2.10
  - TASK-2.11
  - TASK-2.12
  - TASK-2.13
  - TASK-2.14
documentation:
  - doc-1
  - doc-2
type: feature
ordinal: 20
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The learner opens LimitFlash as an installed, offline-capable app on a Mac or iPhone, sees Home and picks an activity; progress is kept privately on the device.

Done when: every child story is Done (this epic depends on all of its stories).

Plan key: E02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Home lists every activity and opens each one
- [x] #2 After the first visit the app installs and launches with no network on Mac and iPhone [G-5]
- [x] #3 Progress survives restarts, migrates across updates and never leaves the device
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Epic closure (autopilot, 2026-12-08): epic ACs checked against done child stories and tests; full npm test 904/904 green on main; evidence in each child's story doc. AC#2 (install and launch offline on Mac and iPhone) stays open until TASK-2.16 (manual installs) is recorded.

AC#2 proven by TASK-2.16 (user installs on Mac and iPhone, 2026-12-08).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
All child stories Done; epic ACs proven by child acceptance tests and the full suite, and AC#2 by the user's real-device installs recorded in TASK-2.16.
<!-- SECTION:FINAL_SUMMARY:END -->
