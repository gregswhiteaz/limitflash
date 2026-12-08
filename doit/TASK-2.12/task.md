File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.12 - Tap-every-control-comfortably-on-an-iPhone.md

Task TASK-2.12 - Tap every control comfortably on an iPhone
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 84000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-2 - Launch and choose
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 3 total):
└─ TASK-2.9 - Choose any shipped activity from Home [completed]
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]

Dependents (1 direct, 1 total):
└─ TASK-2 - Launch and choose [To Do]

Description:
--------------------------------------------------
As a learner, I want every control large enough to tap accurately, so that I don't mis-tap answers on my phone.

REQ-046.4: touch targets are at least 44 x 44 CSS px, on every screen. This story builds a route-table-driven e2e that visits every screen registered in the route table at 375 x 667 and measures every interactive element; it is proven with stub screens. Screens shipped later are covered automatically once registered, and each screen story's own checks run under the global DoD. The helper also supports registered fixture states (stub states) so screens that need setup are measured; this story proves it with stubs of the drill card, feedback, deck summary and resume prompt. The global DoD item (every new or changed control, answer buttons, Continue, summary and resume actions included, measures at least 44 x 44 CSS px [REQ-046.4]) makes each later screen story register and pass its real states.

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Inline text links inside sentences are exempt under WCAG 2.5.8 only if the requirement owner agrees; the clause says every touch target, so prefer padding. Later stories replace the stub states with their real fixture states and the global DoD item binds them to the 44 px check.

Plan key: E02-S12 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given every screen registered in the route table (Home included), When the touch-target e2e runs at 375 x 667, Then every interactive element on each screen measures at least 44 x 44 CSS px [REQ-046.4]
- [ ] #2 Given a stub screen with one interactive element of 40 x 40 CSS px registered in a test route table, When the touch-target e2e runs, Then it fails and names the screen and the element [REQ-046.4]
- [ ] #3 Given a stub screen registered in a test route table, When the touch-target e2e runs, Then that screen is visited and measured without any change to the check [REQ-046.4]
- [ ] #4 Given fixture screen states registered as stub states with the helper (a dealt Basic drill card with its 5 answer buttons, a dealt Advanced card with Fold, Call and Raise and a BB limpers card with Check and Raise, feedback with Continue, a deck summary with its actions, and the resume prompt with its actions), When the touch-target e2e runs at 375 x 667, Then each state is visited and every interactive element in it measures at least 44 x 44 CSS px [REQ-046.4]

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

