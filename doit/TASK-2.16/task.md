File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.16 - Record-the-manual-app-installs-on-Mac-and-iPhone.md

Task TASK-2.16 - Record the manual app installs on Mac and iPhone
==================================================

Status: ○ To Do
Priority: High
Type: task
Ordinal: 106000
Created: 2026-12-06 11:37 (UTC)
Updated: 2026-12-06 12:11 (UTC)
Labels: follow-up, dream-limit-flash, manual
Milestone: m-1
Parent: TASK-2 - Launch and choose

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 6 total):
├─ TASK-2.3 - Install LimitFlash as an app on my Mac and iPhone [completed]
│  └─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
│     ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
└─ TASK-2.4 - Launch the app with no network after the first visit [completed]
   ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   └─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed] (shown above)

Description:
--------------------------------------------------
Why: TASK-2.3 DoD#1-3 (REQ-011.2, REQ-011.3) can only be proven by the user installing the deployed app on real devices, which autopilot cannot do. TASK-2.3 closes with those three items unticked, and their proof moves here. Verification-only: no code to build. If Chrome offers no Install before the service worker exists (TASK-2.3 A-8), re-check after TASK-2.4.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the deployed site, When the user installs it from current Chrome on macOS, Then Install is offered and the app opens in its own window without browser controls; date and Chrome version are recorded in this task [REQ-011.2]
- [ ] #2 Given the deployed site, When the user picks File > Add to Dock in Safari 17+ on macOS, Then the app opens from the Dock without browser controls; date and Safari version are recorded [REQ-011.3]
- [ ] #3 Given the deployed site, When the user picks Share > Add to Home Screen in Safari on iOS, Then the app opens from the Home Screen without browser controls; date and iOS version are recorded [REQ-011.3]

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

Implementation Notes:
--------------------------------------------------
From TASK-2.4: the service worker ships with TASK-2.4, so Chrome's Install offer (AC#1) can be checked once TASK-2.4 is deployed (TASK-2.3 A-8).

