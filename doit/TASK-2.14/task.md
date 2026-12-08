File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.14 - Read-how-to-set-up-and-install-LimitFlash.md

Task TASK-2.14 - Read how to set up and install LimitFlash
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 86000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-2 - Launch and choose
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 4 total):
└─ TASK-2.3 - Install LimitFlash as an app on my Mac and iPhone [completed]
   └─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
      ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
      └─ TASK-2.1 - Open Home and start a Basic drill [completed]
         └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-2 - Launch and choose [To Do]

Description:
--------------------------------------------------
As a learner, I want a README that explains how to install LimitFlash on each of my devices, so that I can install it on a new device without guessing.

REQ-054.1: a LICENSE file states copyright by the owner with all rights reserved and no licence granted (public repository). REQ-054.2: the README lists setup, every npm command, and how to install the app on a Mac and on an iPhone.

## Requirements covered
- REQ-054 (Should): Licence and README — The repository shall state that all rights are reserved and document setup, commands and installation.

Covers: REQ-054

Plan key: E02-S14 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the repository, When LICENSE is read, Then it states copyright by the owner, that all rights are reserved, and that no licence is granted [REQ-054.1]
- [ ] #2 Given the README, When it is read, Then it lists setup steps and how to install the app on a Mac (Chrome Install, Safari File > Add to Dock) and on an iPhone (Safari Share > Add to Home Screen) [REQ-054.2]
- [ ] #3 Given the scripts in package.json, When a docs test compares them with the README, Then every npm command is listed in the README [REQ-054.2]

Definition of Done:
--------------------------------------------------
- [ ] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #6 No new request to another origin is added [REQ-049.1]
- [ ] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

