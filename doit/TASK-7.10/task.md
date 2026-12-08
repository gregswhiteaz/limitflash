File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-7.10 - Keep-my-deck-running-when-an-app-update-arrives.md

Task TASK-7.10 - Keep my deck running when an app update arrives
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 80000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-08 03:55 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-7 - Review the deck
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 36 total):
├─ TASK-2.10 - Update to a new version without losing progress [completed]
│  ├─ TASK-2.4 - Launch the app with no network after the first visit [completed]
│  │  ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│  │  │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│  │  └─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
│  │     ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  │     └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│  │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
│  └─ TASK-2.6 - Keep my progress when the app's data format changes [completed]
│     └─ TASK-2.5 - Keep my progress on this device across restarts [completed]
│        └─ TASK-1.9 - Build the answer record for every answered card [completed]
│           └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│              ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│              │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│              │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│              └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│                 └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│                    ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│                    └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│                       └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
└─ TASK-7.3 - Play a 20-card deck with a progress count [completed]
   ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed]
   │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   ├─ TASK-7.2 - Build a deck with due cards first, then new cards [completed]
   │  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  ├─ TASK-4.2 - Practise every one of the 169 hand classes in the Basic drill [completed]
   │  │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
   │  │     ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  │     ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
   │  │     └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │  ├─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed]
   │  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
   │  │  └─ TASK-1.11 - Compute accuracy with its Acceptable count [completed]
   │  │     └─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
   │  ├─ TASK-5.7 - Deal Advanced cards only from the levels I have unlocked [completed]
   │  │  ├─ TASK-5.2 - Drill raise and raise-and-calls spots with a realistic story before my seat [completed]
   │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
   │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed]
   │  │  │     └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
   │  │  │        ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │        ├─ TASK-1.10 - Name every seat with its seat group [completed]
   │  │  │        │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │        ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
   │  │  │        │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   │  │  │        └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  ├─ TASK-5.3 - Drill re-raise and re-raise-not-mine spots with a realistic story [completed]
   │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  │  ├─ TASK-5.4 - Drill limpers spots with a realistic limp story before my seat [completed]
   │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  │  ├─ TASK-5.5 - Drill blind-defence spots with a realistic raise into my blind [completed]
   │  │  │  ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  │  │  ├─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed] (shown above)
   │  │  │  └─ TASK-5.9 - Show the action before me on the table and as one line of text [completed] (shown above)
   │  │  └─ TASK-5.6 - Unlock the next situation level at 90% accuracy on the newest level [completed] (shown above)
   │  └─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
   └─ TASK-7.15 - Keep my deck and each answer stored as I play [completed]
      ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
      ├─ TASK-2.5 - Keep my progress on this device across restarts [completed] (shown above)
      ├─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)
      ├─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
      │  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
      │  ├─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
      │  ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed] (shown above)
      │  └─ TASK-4.1 - Deal one Basic card with five tier answers [completed] (shown above)
      ├─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
      │  ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
      │  │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
      │  │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
      │  │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
      │  │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed] (shown above)
      │  └─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed] (shown above)
      ├─ TASK-7.1 - Schedule each card in five Leitner boxes [completed] (shown above)
      └─ TASK-7.2 - Build a deck with due cards first, then new cards [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-7 - Review the deck [To Do]

Description:
--------------------------------------------------
As a learner, I want a new app version never to reload the app while I am in a deck, so that an update never interrupts my practice.

E02-S11 shows 'Update available' with Reload on Home. During a deck (cards, feedback, summary not yet reached) the app never reloads itself, whatever the service worker finds; the new version is offered on Home after the deck. Fit: e2e serves build N then N+1 mid-deck (TLH serve-updates tooling).

## Requirements covered
- REQ-053 (Should): App updates — When a new version is deployed, the app shall offer an update without interrupting a deck.

Covers: REQ-053

## Notes
Use a skipWaiting-on-request service worker; never call skipWaiting or location.reload automatically.

Plan key: E07-S10 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given build N is running a deck at card 5 and build N+1 is then served, When the service worker finds N+1, Then the page does not reload, the deck continues at card 5 with the same progress, and every later card is dealt by build N [REQ-053.2]
- [ ] #2 Given a new build was found during a deck, When the deck ends and the learner returns to Home, Then Home shows "Update available" with Reload [REQ-053.2]
- [ ] #3 Given two windows on build N, one mid-deck, When the other window picks Reload into build N+1 (which deletes N's precache and claims both windows), Then the mid-deck window keeps working (every screen it can still open loads with no failed chunk or page error) and finishes the deck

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

Implementation Notes:
--------------------------------------------------
AC#3 added from TASK-2.10 follow-up (security review MINOR: activate deletes the old precache and claim() hands old-build windows to the new worker; lazy chunks may fail). Also from TASK-2.10 judge J-1-01: e2e/support/update-builds.ts serves one dist-update/<browser> folder per browser, so a second update journey in the same project must run serially or get its own folder and port.

