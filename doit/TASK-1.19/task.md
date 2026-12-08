File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-1.19 - Make-the-base-path-Basic-drill-e2e-wait-for-Continue-focus-before-pressing-Enter.md

Task TASK-1.19 - Make the base-path Basic drill e2e wait for Continue focus before pressing Enter
==================================================

Status: ○ To Do
Priority: Medium
Ordinal: 118000
Created: 2026-12-08 05:50 (UTC)
Labels: follow-up, infra, dream-limit-flash
Milestone: m-2
Parent: TASK-1 - Trust every answer to the chart

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 18 total):
└─ TASK-2.13 - Use every screen with assistive technology [completed]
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

Description:
--------------------------------------------------
Branch CI run 47994602811 (TASK-2.13) failed once in webkit-375x667 at e2e/pages-base-path.spec.ts:86: after pressing Enter on Continue the feedback status was still shown (toHaveCount(0) got 1). Re-running passed and 300 local repeats on main did not reproduce it. Likely race under CI load: the test waits only for Continue to be visible, but Feedback.tsx focuses Continue and attaches its Enter handler in a useEffect, so an early Enter does nothing. Caused a real red CI run, so it is tracked.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the base-path Basic drill journey, When it presses Enter to continue, Then it first waits until Continue is focused (or otherwise waits for the handler to be ready) without weakening any assertion
- [ ] #2 Given the journey runs with --repeat-each=50 in webkit-375x667 under parallel load, When it finishes, Then every run passes

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

