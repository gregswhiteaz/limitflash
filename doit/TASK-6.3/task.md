File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.3 - Read-why-the-chart-plays-an-Advanced-hand-this-way.md

Task TASK-6.3 - Read why the chart plays an Advanced hand this way
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 50000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-07 01:25 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 19 total):
├─ TASK-1.10 - Name every seat with its seat group [completed]
│  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│     ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│     │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│     └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
└─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
   ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
   │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
   │  │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
   │  │  ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │  │  │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │  │  │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
   │  │  └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
   │  ├─ TASK-1.9 - Build the answer record for every answered card [completed]
   │  │  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
   │  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
   │     ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
   │     ├─ TASK-1.10 - Name every seat with its seat group [completed] (shown above)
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
As a learner, I want a one-sentence reason in the feedback of every Advanced card, so that I remember the rule behind the play, not just the answer.

Pure template module: reason(spot, handClass, cell) -> sentence. The sentence names the situation, the seat, the chart action and the hand in words, for example "Facing a raise in HJ (Middle), re-raise with ace-king suited." The seat is always the exact seat with its REQ-003.2 label "<seat> (<group>)". Situation phrases cover all 8 situations (unopened, limpers, raise, raise-and-calls, re-raise, re-raise-not-mine, blind-defence-early, blind-defence); the action word fits the situation (raise vs re-raise; Check for the BB limpers call); hand in words: ranks spelled out plus suited/offsuit, pairs as "a pair of sevens" (TLH Trainer's hand names in limitholdem/src/advice/explain.ts; equivalents allowed). At most 200 characters, no empty or unfilled slot, for all 47 drillable spots x 169 hand classes. Shown in the feedback of every Advanced card.

## Requirements covered
- REQ-003 (Must): Seat groups — The app shall assign every seat to exactly one seat group and show it with the seat name.
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-022 (Must): Reason text — The app shall build each reason sentence from a template filled with the card's data.

Covers: REQ-003, REQ-005, REQ-021, REQ-022

## Notes
Keep the template module pure (REQ-048.1 lint rule) so the all-cells test is a fast unit test. Seat label from E01-S06; hand names can follow limitholdem/src/advice/explain.ts.

Plan key: E06-S04 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given AKs in HJ raise whose chart action is raise, When its reason is built, Then it is "Facing a raise in HJ (Middle), re-raise with ace-king suited." [REQ-022.1, REQ-003.2]
- [ ] #2 Given each of the 8 situations, When a reason is built for one of its drillable spots, Then the sentence contains a phrase specific to that situation, the exact seat as its "<seat> (<group>)" label (for example "UTG+1 (Early)", "BB (Blinds)"), the chart action in words and the hand in words (for example "ace-king offsuit", "a pair of sevens" or equivalent) [REQ-022.1, REQ-003.2]
- [ ] #3 Given 72o in BB limpers (chart call), When its reason is built, Then the action is named as check, not call [REQ-022.1, REQ-005.3]
- [ ] #4 Given all 47 drillable spots x 169 hand classes, When every reason is generated, Then each is one sentence of 1-200 characters with no empty slot, no placeholder token, no "undefined", "null" or doubled space [REQ-022.3, REQ-021.3]
- [ ] #5 Given an Advanced card is answered, When the feedback is shown, Then exactly one reason sentence for that card's spot and hand is shown [REQ-021.3]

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
From TASK-6.2 spec: Advanced feedback is one row (grade badge + Continue) under the answered card and ends at ~647 px of 667 on the longest line. Adding a reason, chart grid or answer lines below will not fit 375x667; this story's spec must decide the layout (e.g. replace the answer row or a scrolling feedback panel).

