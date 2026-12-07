File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.11 - Do-not-answer-the-next-card-when-I-double-tap-Continue.md

Task TASK-6.11 - Do not answer the next card when I double-tap Continue
==================================================

Status: ○ To Do
Type: bug
Ordinal: 111000
Created: 2026-12-07 04:19 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: doc-50

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 21 total):
└─ TASK-6.10 - Keep the feedback on screen when I double-tap an answer [completed]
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
Found while specifying TASK-6.10 (doc-50), which guards the feedback against a double-tap on an ANSWER. The reverse case remains: a double-click on Continue continues on the first click, then the next card's answer buttons appear where Continue was, and the second click answers the next card by accident, so the learner is graded on a card they never read. In the Basic drill and lesson practice BasicCardView swaps the answer group and Feedback in the same place (src/ui/BasicDrill.tsx:66-85), so this applies. In the Advanced drill the answers stay above the feedback, but the table diagram returns on the next card and may push the answers under Continue's old position; confirm in a browser at 375x667 before deciding the Advanced fix. Reuse the TASK-6.10 guard pattern (500 ms window, pointer clicks with detail>=1 only, keyboard never guarded, no visual change).

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a Basic drill card showing feedback, When I double-click Continue (second click within about 500 ms of the next card appearing), Then the next card is dealt once and is NOT answered by the second click
- [ ] #2 Given a lesson practice card showing feedback (including the 4th to 5th card), When I double-click Continue, Then the next card appears unanswered and the position and record count advance by one only
- [ ] #3 Given an Advanced drill card showing feedback, When I double-click Continue, Then the next card is not answered by the second click (first confirm in a browser whether the layout lets it happen; if it cannot, record that in the task and pin it with a test)
- [ ] #4 Given a new card was just shown, When I tap an answer after the window (about 500 ms) has passed, Then it is answered normally, exactly once
- [ ] #5 Given a new card was just shown, When I answer with the keyboard (Tab to an answer, Enter or Space) at once, Then it answers immediately and is never delayed
- [ ] #6 The guard has a unit test with fake timers at the card-view level (499/500 ms boundary, pointer vs keyboard) and one real-browser e2e double-click on Continue in Chromium and WebKit that fails without the fix
- [ ] #7 The TASK-6.10 answer-side guard, grading, answer records and lesson ticks are unchanged and written once; locked tests stay green and any added e2e cost is stated

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

