File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.9 - Keep-card-and-feedback-motion-short-and-off-when-I-ask-for-reduced-motion.md

Task TASK-6.9 - Keep card and feedback motion short and off when I ask for reduced motion
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 91000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-6 - Learn from each answer
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 19 total):
└─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
   ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
   │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │  │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
   │  │     ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │  │     │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   │  │     └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
   │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │  │  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │  │  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  │  └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
   │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
   │     ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │     ├─ TASK-1.10 - Name every seat with its seat group [completed]
   │     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │     ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
   │     │  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
   │     │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │     └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
   └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
      ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
      ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
      ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
      │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
      │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
      └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
         ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
         ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
         └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-6 - Learn from each answer [To Do]

Description:
--------------------------------------------------
As a learner, I want short drill transitions that switch off with my reduced-motion setting, so that drilling stays fast and comfortable.

Only two kinds of motion are allowed in the app: the card deal transition (Basic and Advanced cards) and the feedback transition. Each lasts at most 200 ms. When the system's prefers-reduced-motion is reduce, both are off (instant). No other screen animates.

## Requirements covered
- REQ-050 (Should): Look and feel — The app shall use TLH Trainer's visual style and a sibling logo.

Covers: REQ-050

## Notes
Use CSS transitions with a single duration token and a prefers-reduced-motion media query; Playwright can emulate reducedMotion and read document.getAnimations().

Plan key: E06-S09 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given default motion settings, When a card is dealt and when feedback appears, Then each transition's total duration (delay + duration) is at most 200 ms [REQ-050.4]
- [ ] #2 Given the browser emulates prefers-reduced-motion: reduce, When a card is dealt and feedback appears, Then no transition or animation runs (computed durations are 0) [REQ-050.4]
- [ ] #3 Given every screen other than the drill card and feedback, When the page's running animations are listed, Then there are none [REQ-050.4]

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

