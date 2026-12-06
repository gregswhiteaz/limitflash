---
id: TASK-2.16
title: Record the manual app installs on Mac and iPhone
status: To Do
assignee: []
created_date: '2026-12-06T11:37:00Z'
updated_date: '2026-12-06T12:11:00Z'
labels:
  - follow-up
  - dream-limit-flash
  - manual
milestone: m-1
dependencies:
  - TASK-2.3
  - TASK-2.4
parent_task_id: TASK-2
priority: high
type: task
ordinal: 106000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: TASK-2.3 DoD#1-3 (REQ-011.2, REQ-011.3) can only be proven by the user installing the deployed app on real devices, which autopilot cannot do. TASK-2.3 closes with those three items unticked, and their proof moves here. Verification-only: no code to build. If Chrome offers no Install before the service worker exists (TASK-2.3 A-8), re-check after TASK-2.4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given the deployed site, When the user installs it from current Chrome on macOS, Then Install is offered and the app opens in its own window without browser controls; date and Chrome version are recorded in this task [REQ-011.2]
- [ ] #2 Given the deployed site, When the user picks File > Add to Dock in Safari 17+ on macOS, Then the app opens from the Dock without browser controls; date and Safari version are recorded [REQ-011.3]
- [ ] #3 Given the deployed site, When the user picks Share > Add to Home Screen in Safari on iOS, Then the app opens from the Home Screen without browser controls; date and iOS version are recorded [REQ-011.3]
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-2.4: the service worker ships with TASK-2.4, so Chrome's Install offer (AC#1) can be checked once TASK-2.4 is deployed (TASK-2.3 A-8).
<!-- SECTION:NOTES:END -->
