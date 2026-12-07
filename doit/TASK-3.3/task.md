File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-3.3 - See-a-tick-on-a-lesson-once-I-finish-its-practice-cards.md

Task TASK-3.3 - See a tick on a lesson once I finish its practice cards
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 31000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-3 - Learn the chart
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 19 total):
├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
│  └─ TASK-1.9 - Build the answer record for every answered card [completed]
│     └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│        ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│        │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│        │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│        │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│        └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│           └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│              ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│              └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│                 └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
└─ TASK-3.2 - Practise 5 Basic cards at the end of lesson 1 [completed]
   ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
   ├─ TASK-3.1 - Read lesson 1 Hand tiers from the Learn screen [completed]
   │  ├─ TASK-1.3 - Compute every hand's tier from the chart [completed] (shown above)
   │  └─ TASK-2.9 - Choose any shipped activity from Home [completed]
   │     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
   │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
   │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
   │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │     └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   ├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
   │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   │  │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
   └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
      ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
      ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
      └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)

Dependents (6 direct, 12 total):
├─ TASK-3 - Learn the chart [To Do]
├─ TASK-3.4 - Replay a lesson at any time [To Do]
│  └─ TASK-3 - Learn the chart [To Do] (shown above)
├─ TASK-3.5 - See Learn marked "Start here" until I have learned or answered any card [To Do]
│  ├─ TASK-3 - Learn the chart [To Do] (shown above)
│  ├─ TASK-3.9 - Open the Basic and Advanced drills without doing any lesson [To Do]
│  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
│  │  └─ TASK-3.10 - Open the Focus drill without doing any lesson [To Do]
│  │     └─ TASK-3 - Learn the chart [To Do] (shown above)
│  └─ TASK-9.12 - Reset my progress to a fresh start [To Do]
│     └─ TASK-9 - Track mastery and rank [To Do]
├─ TASK-3.6 - Learn position and folded-to-you play in lessons 2 and 3 [To Do]
│  ├─ TASK-3 - Learn the chart [To Do] (shown above)
│  ├─ TASK-3.7 - Learn play behind limpers and facing a raise in lessons 4 and 5 [To Do]
│  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
│  │  ├─ TASK-3.8 - Learn re-raises and blind play in lessons 6 and 7 [To Do]
│  │  │  └─ TASK-3 - Learn the chart [To Do] (shown above)
│  │  └─ TASK-3.11 - Answer lesson practice cards without a countdown [To Do]
│  │     └─ TASK-3 - Learn the chart [To Do] (shown above)
│  └─ TASK-3.8 - Learn re-raises and blind play in lessons 6 and 7 [To Do] (shown above)
├─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
│  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
└─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want a lesson marked completed with a tick on the Learn screen when I finish its 5 practice cards, so that I can see which lessons I have done.

Finishing a lesson's practice cards means answering all 5, whatever their grades (REQ-012.4). The tick is stored with the lesson ticks in the on-device store (E02-S04) and survives restarts. Leaving a lesson before the 5th practice card is answered does not complete it. After finishing, the learner sees that the lesson is completed and returns to the Learn screen. Ticks are deleted only by a progress reset (REQ-032, E09).

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.

Covers: REQ-012

## Notes
Store ticks as {lessonId, completedAt}; the first completion time is kept on replays.

Plan key: E03-S03 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given lesson 1 not completed, When the learner answers all 5 practice cards and continues past the last feedback (e2e), Then the Learn screen shows lesson 1 with a tick [REQ-012.4]
- [ ] #2 Given lesson 1's practice with all 5 cards answered Wrong, When the 5th card is answered, Then lesson 1 is still marked completed with a tick [REQ-012.4]
- [ ] #3 Given lesson 1's practice with 4 of 5 cards answered, When the learner leaves the lesson for the Learn screen, Then lesson 1 shows no tick [REQ-012.4]
- [ ] #4 Given lesson 1 completed, When the app is closed and launched again (e2e restart), Then the Learn screen still shows lesson 1 with a tick [REQ-012.4]
- [ ] #5 Given only lesson 1 completed, When the Learn screen opens, Then only lesson 1 has a tick and the tick is not conveyed by colour alone (it has a text label such as "Completed" for assistive technology) [REQ-012.4]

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

