---
id: TASK-1.11
title: Compute accuracy with its Acceptable count
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.4
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-19
parent_task_id: TASK-1
priority: high
type: task
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want one accuracy figure computed the same way everywhere, so that my scores match the rule that decides Casino-ready.

Accuracy = (Correct + Acceptable) / answered cards, as a percentage with one decimal place. Time-outs count as answered Wrong cards. Wherever accuracy is shown, the Acceptable count is shown next to it. Zero answered cards shows "—". Pure function plus formatter used by the deck summary (E07) and Progress/rank (E09). Enabler (pure logic, no UI): the learner sees this through E05-S06, E07-S04, E09-S01, E09-S04; learner benefit: my scores match the rule that decides Casino-ready.

## Requirements covered
- REQ-009 (Must): Accuracy — The app shall compute every accuracy figure as (Correct + Acceptable) ÷ answered cards.

Covers: REQ-009

## Notes
Round half away from zero to one decimal; keep the raw ratio for rank thresholds (E09) so rounding never decides a rank.

Plan key: E01-S09 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given 18 Correct, 1 Acceptable and 1 Wrong answers, When accuracy is computed and formatted, Then it shows "95.0%" with "1 Acceptable" next to it [REQ-009.1, REQ-009.3]
- [x] #2 Given 2 Correct and 1 Wrong answers, When accuracy is formatted, Then it shows "66.7%"; given 1 Correct of 1 it shows "100.0%"; given 0 Correct of 5 it shows "0.0%" [REQ-009.1]
- [x] #3 Given 19 Correct answers and 1 time-out, When accuracy is computed, Then the time-out counts as an answered Wrong card and accuracy is "95.0%" [REQ-009.2]
- [x] #4 Given zero answered cards, When accuracy is formatted, Then it shows "—" [REQ-009.4]
- [x] #5 Given any set of graded answers, When the formatted accuracy is produced, Then the output always carries the Acceptable count alongside the percentage (for example "0 Acceptable" when there are none) [REQ-009.3]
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
1. src/core/accuracy: accuracyOf(answers) -> counts + raw ratio (time-outs count Wrong)
2. Integer half-away-from-zero rounding to one decimal
3. formatPercent / formatAcceptable / formatAccuracy ('95.0% (1 Acceptable)', '— (0 Acceptable)')
4. Acceptance + rounding/threshold unit tests

Full spec: doit/TASK-1.11/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: src/core/accuracy (accuracyOf, formatPercent, formatAcceptable, formatAccuracy; exact integer rounding). Gate PASS. SPEC-10: branch CI 47639516454 green on b9bc262. SPEC-11: diff/network check exit 0.

Step 6a: no follow-ups (4 non-blocking items below the bar, in doc-19).

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added pure module src/core/accuracy/accuracy.ts: accuracyOf, formatPercent, formatAcceptable, formatAccuracy. Accuracy is (Correct+Acceptable)/answered, rounded half away from zero to one decimal with exact integer math. Time-outs count as Wrong, 0 answered shows an em dash, and the Acceptable count is always shown. Verified by judge round 1 PASS 11/11 (BigInt rounding check over 1M cases, all mutants caught), npm test 106 pass, tooling 20 pass. Review assumptions A-1..A-8 and the auto-accepted Q-1/Q-2 joined strings. TASK-1.9 must name its record fields grade and timedOut (note added). Four non-blocking nits are not tracked.
<!-- SECTION:FINAL_SUMMARY:END -->
