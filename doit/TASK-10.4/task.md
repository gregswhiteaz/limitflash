File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-10.4 - Answer-against-a-countdown-that-times-the-card-out-at-zero.md

Task TASK-10.4 - Answer against a countdown that times the card out at zero
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 93000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-08 07:42 (UTC)
Labels: dream-limit-flash
Milestone: m-2
Parent: TASK-10 - Tune the drills
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (4 direct, 19 total):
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
├─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
│  ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
│  ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed] (shown above)
│  └─ TASK-2.1 - Open Home and start a Basic drill [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
├─ TASK-5.10 - Answer an Advanced card with only the legal actions [completed]
│  ├─ TASK-1.7 - Offer only the legal answers in each Advanced spot [completed] (shown above)
│  ├─ TASK-1.8 - Grade an Advanced answer with Major mistakes flagged [completed] (shown above)
│  ├─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
│  └─ TASK-5.8 - Drill an Advanced card in an unopened spot and see my hand, the table and my seat [completed]
│     ├─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     ├─ TASK-1.10 - Name every seat with its seat group [completed]
│     │  └─ TASK-1.6 - Deal Advanced spots only from the 47 drillable spots [completed] (shown above)
│     ├─ TASK-2.9 - Choose any shipped activity from Home [completed]
│     │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
│     └─ TASK-5.1 - Classify a prior action into its situation with TLH Trainer's rules [completed]
└─ TASK-10.3 - Choose an answer timer in Settings [completed]
   └─ TASK-10.2 - Choose my deck size in Settings [completed]
      ├─ TASK-2.5 - Keep my progress on this device across restarts [completed]
      │  └─ TASK-1.9 - Build the answer record for every answered card [completed] (shown above)
      └─ TASK-2.9 - Choose any shipped activity from Home [completed] (shown above)

Dependents (4 direct, 6 total):
├─ TASK-3.11 - Answer lesson practice cards without a countdown [To Do]
│  └─ TASK-3 - Learn the chart [To Do]
├─ TASK-7.16 - Keep the answer timer fixed for the whole deck [To Do]
│  └─ TASK-7 - Review the deck [To Do]
├─ TASK-10 - Tune the drills [To Do]
└─ TASK-10.5 - Pause the countdown while the app is hidden [To Do]
   └─ TASK-10 - Tune the drills [To Do] (shown above)

Description:
--------------------------------------------------
As a learner, I want a countdown on each drill card that ends the card when it reaches zero, so that I train to decide as fast as the table demands.

While the timer setting (E10-S02) is 3, 5 or 10 s, each Basic, Advanced and Focus drill card shows a countdown that starts when the card appears and shows whole seconds remaining, rounded up (REQ-034.1). At zero the card is graded by REQ-008: recorded Wrong, not Major, answer "Time-out", timed-out true (E01-S10 builds that record). The "Time's up" feedback is E06 (REQ-008.2). Lesson practice cards are never timed (REQ-034.4, E03). The timer value is read when the drill starts; E07 snapshots it per deck. Fit: e2e with a 3 s timer times out at 3.0 s +/- 0.2 s.

## Requirements covered
- REQ-008 (Should): Timed-out cards — If the answer timer runs out before the user answers, then the app shall grade the card Wrong and not Major.
- REQ-033 (Should): Settings — When the user changes a setting, the app shall save it at once and apply it from the next deck.
- REQ-034 (Should): Answer timer — While the answer timer is on, the app shall show a countdown on each card and time the card out at zero.

Covers: REQ-008, REQ-033, REQ-034

## Notes
Drive the countdown from an injectable clock so unit tests use a fake clock; e2e uses Playwright's clock control where possible.

Plan key: E10-S03 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the timer is 3 s, When a Basic card appears, Then a countdown shows 3, then 2, then 1, each value showing the whole seconds remaining rounded up [REQ-034.1]
- [ ] #2 Given the timer is 5 s, When an Advanced card appears, Then the countdown starts at 5 at the moment the card is shown, not when the drill screen opened [REQ-034.1]
- [ ] #3 Given the timer is 3 s and the learner does not answer, When the countdown reaches zero (e2e in Chromium and WebKit), Then the card times out 3.0 s +/- 0.2 s after it appeared and no answer can be picked for it any more [REQ-034.2]
- [ ] #4 Given an Advanced card AA in UTG unopened with the timer at 3 s, When it times out, Then its stored record has answer "Time-out", grade Wrong, Major false and timed-out true [REQ-034.2, REQ-008.1]
- [ ] #5 Given a Basic card with the timer at 3 s, When it times out, Then its stored record has answer "Time-out", grade Wrong and Major false [REQ-034.2, REQ-008.1]
- [ ] #6 Given the timer is 5 s, When the learner answers 2 s after the card appears, Then the countdown stops, the answer is graded against the chart and no time-out is recorded for that card [REQ-034.2]
- [ ] #7 Given the timer is Off, When any drill card appears, Then no countdown is shown and the card never times out [REQ-034.1, REQ-033.2]
- [ ] #8 Given a card's countdown reaches zero, When it times out, Then the drill calls run.answer(TIME_OUT_ANSWER, …) so the TASK-6.8 feedback shows "Your answer/pick: Time's up", and the layout sweep registers Basic and Advanced timed-out states (drillCard, axe, 44px, ≤659)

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
AC added from TASK-6.8 Q-2 follow-up: the timed-out feedback views exist; this story triggers them and sweeps them.

From TASK-6.8 review NIT: pass TIME_OUT_GRADE (answer-record.ts) as AdvancedFeedback's grade when wiring the time-out.

