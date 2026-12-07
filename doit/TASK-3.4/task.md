File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-3.4 - Replay-a-lesson-at-any-time.md

Task TASK-3.4 - Replay a lesson at any time
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 41000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-3 - Learn the chart
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 20 total):
└─ TASK-3.3 - See a tick on a lesson once I finish its practice cards [completed]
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

Dependents (1 direct, 1 total):
└─ TASK-3 - Learn the chart [To Do]

Description:
--------------------------------------------------
As a learner, I want to replay any lesson from its first page through its practice cards, so that I can refresh a concept whenever I feel shaky on it.

Any lesson can be reopened and replayed at any time, completed or not (REQ-012.5). A replay starts at page 1 and ends with 5 fresh practice cards drawn from the lesson's scope with a new seed; those answers are graded, recorded with the lesson id and scheduled like any practice card (E03-S02). Replaying a completed lesson keeps its tick, whether or not the replay is finished.

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.

Covers: REQ-012, REQ-014

Plan key: E03-S04 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given lesson 1 completed, When the learner opens it again from the Learn screen, Then it starts at page 1 and its pages and practice can be gone through again [REQ-012.5]
- [ ] #2 Given lesson 1 completed, When the learner replays it and finishes its 5 practice cards, Then 5 new answer records with lesson 1's id are stored and lesson 1 keeps one tick [REQ-012.5, REQ-014.2]
- [ ] #3 Given lesson 1 completed, When the learner replays it and leaves after page 2, Then lesson 1 still shows its tick [REQ-012.5, REQ-012.4]
- [ ] #4 Given lesson 1 not completed and left on page 3, When the learner opens it again, Then it opens at page 1 [REQ-012.5]
- [ ] #5 Given lesson 1 replayed twice, When each replay's practice cards are dealt, Then each replay takes a new seed from the seeded random source (the second replay's seed differs from the first's) and its 5 hand classes are exactly those the practice deal returns for that seed [REQ-012.5]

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

