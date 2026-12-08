File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.11 - Recognise-LimitFlash-by-its-own-logo-icon.md

Task TASK-2.11 - Recognise LimitFlash by its own logo icon
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 83000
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
As a learner, I want LimitFlash's installed icon to show its own logo in the TLH Trainer family style, so that I can tell it apart from TLH Trainer on my Dock and Home Screen.

REQ-050.3: the logo is a LimitFlash variant of the TLH Trainer logo (limitholdem/src/assets/tlh-logo.jpg), used for the app icons; user sign-off on the logo. REQ-055.1: icons exist at 180, 192 and 512 px plus a maskable 512 px icon, generated from the logo; build test checks each file and size. These replace the REQ-011.4 placeholders.

## Requirements covered
- REQ-050 (Should): Look and feel — The app shall use TLH Trainer's visual style and a sibling logo.
- REQ-055 (Should): App icons and manifest assets — The app shall ship icon files generated from the LimitFlash logo for every size the manifest and Apple touch icon name.

Covers: REQ-050, REQ-055

## Notes
Generate sizes from one source image at build time like limitholdem/tools/pwa/app-icons.ts; keep the maskable icon's artwork inside the safe zone.

Plan key: E02-S10 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the LimitFlash logo, When the user reviews it beside the TLH Trainer logo, Then the user signs off that it is a LimitFlash variant of the TLH Trainer logo (sign-off recorded in this story) [REQ-050.3]
- [ ] #2 Given the production build, When the icon files are checked, Then icons generated from the LimitFlash logo exist at 180, 192 and 512 px plus a maskable 512 px icon, each at its exact size [REQ-055.1]
- [ ] #3 Given the production build, When the manifest is read, Then its icons are the logo icons at 192 and 512 px plus the 512 px icon with purpose "maskable", and index.html's Apple touch icon is the 180 px logo icon [REQ-055.1, REQ-050.3]
- [ ] #4 Given the production build, When the icon files are listed, Then none of the "LF" placeholder icons remains [REQ-050.3]

Definition of Done:
--------------------------------------------------
- [ ] #1 Logo source file is committed under src/assets with the generator that produces the icon sizes
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

