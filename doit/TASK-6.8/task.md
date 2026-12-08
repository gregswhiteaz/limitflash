File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.8 - See-Times-up-and-the-chart-answer-when-a-card-times-out.md

Task TASK-6.8 - See Time's up and the chart answer when a card times out
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 90000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-07 15:57 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-6 - Learn from each answer
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 20 total):
├─ TASK-1.9 - Build the answer record for every answered card [completed]
│  └─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed]
│     ├─ TASK-1.4 - Grade a Basic tier answer [completed]
│     │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│     │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│     │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
│     └─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed]
│        └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed]
│           ├─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed] (shown above)
│           └─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
│              └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
└─ TASK-6.5 - Compare my answer with the chart answer and its also-OK alternative [completed]
   └─ TASK-6.2 - See the grade of an Advanced answer with colour, icon and Major flag [completed]
      ├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
      │  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
      │  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
      │  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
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
As a learner, I want the feedback to show "Time's up" with the chart answer when my timer runs out, so that I still learn the right play when I was too slow.

When a card is graded as timed out (E01-S10: answer "Time-out", Wrong, not Major; the countdown itself is E10's), the feedback shows "Time's up" instead of a learner answer, the grade Wrong without "Major", and the chart answer (Advanced: chart action, plus any "also OK" alternative; Basic: the hand's tier), with the reason and grid as for any answer. Continue rules are unchanged. Tests may drive the time-out through the grading entry point without the E10 timer.

## Requirements covered
- REQ-008 (Should): Timed-out cards — If the answer timer runs out before the user answers, then the app shall grade the card Wrong and not Major.

Covers: REQ-008

## Notes
End-to-end check with a real 3 s timer belongs with E10's timer story; this story proves the feedback for a timed-out grade.

Plan key: E06-S08 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given an Advanced card AA in UTG unopened that times out, When the feedback is shown, Then it shows "Time's up", the grade "Wrong" without "Major" and the chart answer Raise [REQ-008.2]
- [ ] #2 Given a Basic card for a Strong hand that times out, When the feedback is shown, Then it shows "Time's up", "Wrong" without "Major" and the hand's tier Strong [REQ-008.2]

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
From TASK-6.4 (doc-71): Advanced feedback now shows a compact chart grid and its tallest state ends at 643/667 px at 375×667 — only 24 px headroom. The Time's up state must make its own layout decision and keep the drill-card fit (REQ-047.3) in the layout sweep.

From TASK-6.7: with the tier grid, the tallest Basic feedback is 626/667 at 375×667 (33 px to the 659 spare line). A Basic time-out feedback that adds lines needs its own fit check (CI Linux fonts ~30 px taller).

