---
id: TASK-10.4
title: Answer against a countdown that times the card out at zero
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.3
  - TASK-4.1
  - TASK-5.10
  - TASK-1.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-115
parent_task_id: TASK-10
priority: medium
type: feature
ordinal: 93000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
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
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the timer is 3 s, When a Basic card appears, Then a countdown shows 3, then 2, then 1, each value showing the whole seconds remaining rounded up [REQ-034.1]
- [x] #2 Given the timer is 5 s, When an Advanced card appears, Then the countdown starts at 5 at the moment the card is shown, not when the drill screen opened [REQ-034.1]
- [x] #3 Given the timer is 3 s and the learner does not answer, When the countdown reaches zero (e2e in Chromium and WebKit), Then the card times out 3.0 s +/- 0.2 s after it appeared and no answer can be picked for it any more [REQ-034.2]
- [x] #4 Given an Advanced card AA in UTG unopened with the timer at 3 s, When it times out, Then its stored record has answer "Time-out", grade Wrong, Major false and timed-out true [REQ-034.2, REQ-008.1]
- [x] #5 Given a Basic card with the timer at 3 s, When it times out, Then its stored record has answer "Time-out", grade Wrong and Major false [REQ-034.2, REQ-008.1]
- [x] #6 Given the timer is 5 s, When the learner answers 2 s after the card appears, Then the countdown stops, the answer is graded against the chart and no time-out is recorded for that card [REQ-034.2]
- [x] #7 Given the timer is Off, When any drill card appears, Then no countdown is shown and the card never times out [REQ-034.1, REQ-033.2]
- [x] #8 Given a card's countdown reaches zero, When it times out, Then the drill calls run.answer(TIME_OUT_ANSWER, …) so the TASK-6.8 feedback shows "Your answer/pick: Time's up", and the layout sweep registers Basic and Advanced timed-out states (drillCard, axe, 44px, ≤659)
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #6 No new request to another origin is added [REQ-049.1]
- [x] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. core countdown (deadline-based, whole seconds rounded up) + injectable Clock/useCountdown
2. deck-run: read timer at deck start; per-card taken ref so first of click/key/time-out wins; time-out answers TIME_OUT_ANSWER with TIME_OUT_GRADE
3. Countdown '3 s left' on the progress line (role=timer, 0 px)
4. Tests: core, jsdom acceptance; one e2e (Playwright clock, Chromium+WebKit); 3 sweep states
5. README

Full spec: doit/TASK-10.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-6.8 Q-2 follow-up: the timed-out feedback views exist; this story triggers them and sweeps them.

From TASK-6.8 review NIT: pass TIME_OUT_GRADE (answer-record.ts) as AdvancedFeedback's grade when wiring the time-out.

Autopilot: Q-1, Q-2 auto-accepted (recommended), see doit/TASK-10.4/qa.md.

Build: deadline-based countdown ('N s left' on the progress line, role=timer, 0 px); timer read at deck start; per-card taken ref (first of click/key/time-out wins); time-out answers TIME_OUT_ANSWER with TIME_OUT_GRADE (fixes AdvancedDeck gradeAdvanced RangeError); one e2e (Playwright clock, Chromium+WebKit); 3 sweep states. Gate PASS. Recorded deviation: SPEC-10 expected progress '1 / 10' after a time-out, but a time-out is Wrong and the existing retry rule adds a retry card, so it reads '1 / 11' (spec §7 agrees); app behaviour unchanged.

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a deadline-based countdown ('N s left', role=timer, 0 px height, no animation) to Basic, Advanced and Focus deck cards. The timer setting is read at deck start. At zero the card records Time-out, Wrong, not Major, timedOut true. First of click, key or time-out wins. Fixed a RangeError: AdvancedDeck graded a time-out with gradeAdvanced. Verified: judge r1 PASS 15/15 with real-browser holdout, review r1 had 2 NITs, branch CI green, e2e with Playwright clock in Chromium and WebKit, 3 sweep states (tallest about 605 px). Review: assumptions A-1..A-6 (A-1: resumed deck uses the current timer setting). Deviation: after a time-out progress reads 1 / 11, not 1 / 10, because Wrong adds a retry card. Risks: about 1,276 lines vs the 1,000 budget, mostly tests. TASK-7.16 owns the timer snapshot on resume and the retry-on-time-out check.
<!-- SECTION:FINAL_SUMMARY:END -->
