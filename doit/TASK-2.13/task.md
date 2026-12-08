File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.13 - Use-every-screen-with-assistive-technology.md

Task TASK-2.13 - Use every screen with assistive technology
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 85000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-2 - Launch and choose
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (3 direct, 17 total):
├─ TASK-2.7 - Keep drilling when my stored progress cannot be loaded or saved [completed]
│  └─ TASK-2.5 - Keep my progress on this device across restarts [completed]
│     └─ TASK-1.9 - Build the answer record for every answered card [completed]
│        └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│           ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│           │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│           │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│           │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│           └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│              └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│                 ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│                 └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│                    └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
└─ TASK-2.10 - Update to a new version without losing progress [completed]
   ├─ TASK-2.4 - Launch the app with no network after the first visit [completed]
   │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  └─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   │     ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │     └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   └─ TASK-2.6 - Keep my progress when the app's data format changes [completed]
      └─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-2 - Launch and choose [To Do]

Description:
--------------------------------------------------
As a learner, I want every LimitFlash screen to pass an accessibility scan, so that I can use the app with VoiceOver, zoom or keyboard on either device.

REQ-046.1: an axe scan of every screen reports zero violations (WCAG 2.1 AA). Each story scans its own screens through the global DoD; this story adds one route-table-driven e2e that walks every screen registered in the route table, plus the states E02 owns (storage error messages, update notice), in one run so a regression anywhere fails CI. Proven with stub screens; later screens join the run when registered.

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Reuse the axe helper from E02-S01 and the exported route table from E02-S03.

Plan key: E02-S13 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given every screen registered in the route table plus the storage error messages and the update notice, When the all-screen axe scan runs in Chromium and WebKit, Then it reports zero violations [REQ-046.1]
- [ ] #2 Given a stub screen with one deliberate axe violation registered in a test route table, When the all-screen scan runs, Then the run fails and names the screen and rule [REQ-046.1]
- [ ] #3 Given a stub screen registered in a test route table, When the all-screen scan runs, Then that screen is scanned without any change to the scan [REQ-046.1]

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

