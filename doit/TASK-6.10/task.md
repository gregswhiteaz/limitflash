File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.10 - Keep-the-feedback-on-screen-when-I-double-tap-an-answer.md

Task TASK-6.10 - Keep the feedback on screen when I double-tap an answer
==================================================

Status: ○ To Do
Priority: High
Type: bug
Ordinal: 110000
Created: 2026-12-07 03:56 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: doc-49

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

Description:
--------------------------------------------------
Found by the TASK-3.3 judge in a real browser. After answering a practice card, the answer buttons are replaced by the feedback block, and its Continue button appears in the same place. A quick second tap (double-click) lands on the feedback and continues at once, so the learner never reads the feedback. In src/ui/Feedback.tsx the whole feedback section has onClick={onContinue}; Feedback is shared by BasicCardView (BasicDrill and LessonPractice) and AdvancedDrill, so all three screens are affected. The answer record and lesson tick are still written once. Doc: doc-49.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a Basic drill card, When I answer and then tap again within a short window (about 500 ms) in the same spot, Then the feedback stays and the next card is not dealt
- [ ] #2 Given an Advanced drill card, When I answer and tap again within that window, Then the feedback stays and the next card is not dealt
- [ ] #3 Given a lesson practice card (including the 5th), When I answer and tap again within that window, Then the feedback stays and the lesson does not move on
- [ ] #4 Given feedback is showing, When I deliberately press Continue (click, tap, Enter or Space) after the window, Then it continues exactly once as today
- [ ] #5 Given an answer was graded, When the guard is active, Then grading, the answer record and the lesson tick are unchanged and written once
- [ ] #6 The guard is covered by a test at the shared Feedback level plus one real-browser e2e check on at least one drill screen

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

