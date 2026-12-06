File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.3 - Install-LimitFlash-as-an-app-on-my-Mac-and-iPhone.md

Task TASK-2.3 - Install LimitFlash as an app on my Mac and iPhone
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 10000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-2 - Launch and choose
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 3 total):
└─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (3 direct, 3 total):
├─ TASK-2 - Launch and choose [To Do]
├─ TASK-2.11 - Recognise LimitFlash by its own logo icon [To Do]
│  └─ TASK-2 - Launch and choose [To Do] (shown above)
└─ TASK-2.14 - Read how to set up and install LimitFlash [To Do]
   └─ TASK-2 - Launch and choose [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want to install LimitFlash as a standalone app on each of my devices, so that it opens like a native app without browser controls.

REQ-011: the manifest names the app "LimitFlash", sets display standalone and provides icons at 192 and 512 px plus an Apple touch icon at 180 px (011.1). Chrome on macOS offers Install (011.2). Safari on macOS adds it with File > Add to Dock and Safari on iOS with Share > Add to Home Screen; both open without browser controls (011.3). Until the REQ-055 logo icons exist, placeholder icons (the text "LF" on the app colour) are present at 180, 192 and 512 px (011.4). Fit: build test of the manifest and icon files; manual install on both devices recorded here.

## Requirements covered
- REQ-011 (Must): Installable app — The app shall be installable as a standalone app named "LimitFlash" on a Mac and an iPhone.
- REQ-051 (Must): Hosting and deployment — The app shall be built by GitHub Actions and deployed to GitHub Pages from a public repository on every push to main whose checks pass.

Covers: REQ-011, REQ-051

## Notes
TLH Trainer emits the manifest and icons from a Vite plugin (limitholdem/tools/pwa/install-plugin.ts, app-icons.ts); the placeholder icons can be generated the same way.

Plan key: E02-S07 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the production build, When the manifest is validated, Then name is "LimitFlash", display is "standalone", it lists icons of 192 x 192 and 512 x 512 px, and index.html links an Apple touch icon of 180 x 180 px [REQ-011.1]
- [ ] #2 Given the production build, When the icon files are read, Then placeholder icons showing "LF" on the app colour exist at exactly 180, 192 and 512 px and every icon the manifest or index.html names exists [REQ-011.4]
- [ ] #3 Given the deployed site under /limitflash/, When the manifest's start_url and scope are read, Then both point inside /limitflash/ [REQ-011.1, REQ-051.2]

Definition of Done:
--------------------------------------------------
- [ ] #1 Manual release check, recorded in this story with date and browser version: in current Chrome on macOS the deployed site offers Install and the installed app opens in its own window without browser controls [REQ-011.2]
- [ ] #2 Manual release check, recorded with date and browser version: in Safari 17+ on macOS, File > Add to Dock adds the app and it opens from the Dock without browser controls [REQ-011.3]
- [ ] #3 Manual release check, recorded with date and iOS version: in Safari on iOS, Share > Add to Home Screen adds the app and it opens from the Home Screen without browser controls [REQ-011.3]
- [ ] #4 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #5 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #6 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #7 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #8 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #9 No new request to another origin is added [REQ-049.1]
- [ ] #10 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #11 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

