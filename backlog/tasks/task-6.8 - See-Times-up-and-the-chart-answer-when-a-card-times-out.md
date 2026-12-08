---
id: TASK-6.8
title: See Time's up and the chart answer when a card times out
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-6.5
  - TASK-1.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-107
parent_task_id: TASK-6
priority: medium
type: feature
ordinal: 90000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the feedback to show "Time's up" with the chart answer when my timer runs out, so that I still learn the right play when I was too slow.

When a card is graded as timed out (E01-S10: answer "Time-out", Wrong, not Major; the countdown itself is E10's), the feedback shows "Time's up" instead of a learner answer, the grade Wrong without "Major", and the chart answer (Advanced: chart action, plus any "also OK" alternative; Basic: the hand's tier), with the reason and grid as for any answer. Continue rules are unchanged. Tests may drive the time-out through the grading entry point without the E10 timer.

## Requirements covered
- REQ-008 (Should): Timed-out cards — If the answer timer runs out before the user answers, then the app shall grade the card Wrong and not Major.

Covers: REQ-008

## Notes
End-to-end check with a real 3 s timer belongs with E10's timer story; this story proves the feedback for a timed-out grade.

Plan key: E06-S08 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an Advanced card AA in UTG unopened that times out, When the feedback is shown, Then it shows "Time's up", the grade "Wrong" without "Major" and the chart answer Raise [REQ-008.2]
- [x] #2 Given a Basic card for a Strong hand that times out, When the feedback is shown, Then it shows "Time's up", "Wrong" without "Major" and the hand's tier Strong [REQ-008.2]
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
1. Basic and Advanced feedback views accept TIME_OUT_ANSWER; answer line shows "Time's up"; grade Wrong (no Major); chart answer / tier, reason and grid unchanged
2. TIME_OUT_GRADE export, TIME_UP_TEXT
3. time-out-feedback.acceptance.test.tsx (happy-dom, fake timers)
4. No trigger wiring (TASK-10.4 AC added)

Full spec: doit/TASK-6.8/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-6.4 (doc-71): Advanced feedback now shows a compact chart grid and its tallest state ends at 643/667 px at 375×667 — only 24 px headroom. The Time's up state must make its own layout decision and keep the drill-card fit (REQ-047.3) in the layout sweep.

From TASK-6.7: with the tier grid, the tallest Basic feedback is 626/667 at 375×667 (33 px to the 659 spare line). A Basic time-out feedback that adds lines needs its own fit check (CI Linux fonts ~30 px taller).

Autopilot: Q-1, Q-2 auto-accepted (recommended), see doit/TASK-6.8/qa.md. TASK-10.4 got an AC to trigger and sweep the timed-out state.

Build: Basic and Advanced feedback views accept TIME_OUT_ANSWER (answer line "Time's up", grade Wrong, chart answer/tier); TIME_OUT_GRADE, TIME_UP_TEXT; acceptance tests; README. Gate PASS.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Basic and Advanced feedback now accept TIME_OUT_ANSWER and show "Time's up", grade Wrong (never Major), and the chart answer/tier; reason and grid unchanged. New TIME_OUT_GRADE and TIME_UP_TEXT, acceptance tests, README paragraph. Verified: judge r1 PASS 7/7 (holdout: 235 Advanced combos, 169 Basic hands), review r1 2 NITs, branch CI green. Review assumptions A-1 (views accept the time-out, nothing calls it yet) and A-2 (buttons stay disabled). Limitation: no countdown exists, so the app cannot time out a card; TASK-10.4 owns the trigger, layout-sweep AC and passing TIME_OUT_GRADE.
<!-- SECTION:FINAL_SUMMARY:END -->
