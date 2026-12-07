File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.12 - Do-not-answer-lesson-card-1-when-I-double-click-Start-practice.md

Task TASK-6.12 - Do not answer lesson card 1 when I double-click Start practice
==================================================

Status: ○ To Do
Priority: High
Type: bug
Ordinal: 112000
Created: 2026-12-07 04:46 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: doc-51

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 22 total):
└─ TASK-6.11 - Do not answer the next card when I double-tap Continue [completed]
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
Found while specifying TASK-6.11 (doc-51). In a real Chromium browser, a double-click on Learn -> Start practice answers lesson card 1, because the first card of a screen is not guarded (TASK-6.11 assumption A-2) and the answers appear where Start practice was. Home -> Basic drill is not affected. Reuse the TASK-6.10/6.11 guard pattern (500 ms, pointer clicks with detail>=1 only, keyboard never guarded).

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given I open Learn and double-click Start practice, When lesson card 1 appears, Then it shows unanswered (no feedback, record count unchanged) and the second click answers nothing
- [ ] #2 Given lesson card 1 just appeared, When I tap an answer after about 500 ms, Then it is answered normally, exactly once
- [ ] #3 Given lesson card 1 just appeared, When I answer with the keyboard (Tab to an answer, Enter or Space) at once, Then it answers immediately and is never delayed
- [ ] #4 Given Home -> Basic drill and Advanced drill first cards, When opened, Then behaviour is unchanged unless shown affected in a browser; other screens where a button is replaced in place by answers (for example lesson pages) are checked in Chromium and WebKit at 375x667 and guarded if affected
- [ ] #5 The fix reuses useTapGuard from src/ui/tap-guard.ts with no visual change, and grading, records and ticks stay unchanged
- [ ] #6 One e2e (or a state in e2e/continue-double-tap.spec.ts) double-clicks Start practice in Chromium and WebKit and fails without the fix; locked e2e that answer card 1 right after opening are re-pinned to press('Enter') where needed and the added e2e time is stated

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

