---
id: TASK-5.12
title: Answer Advanced cards from the keyboard
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-5.10
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-106
parent_task_id: TASK-5
priority: medium
type: feature
ordinal: 89000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner on a Mac, I want to answer Advanced cards with single-key shortcuts, so that I can drill at table speed without the mouse.

Shortcuts: F Fold, C Call, K Check, R Raise, shown on the buttons. Only the spot's legal answers respond. Every control on the Advanced card works by keyboard (Tab focus, Enter/Space).

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Ignore shortcuts while Cmd/Ctrl/Alt is held, as in TASK-4.4.

Plan key: E05-S12 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an SB unopened card is shown, When the learner reads the buttons, Then they show F Fold, C Call, R Raise; and on a BB limpers card they show K Check, R Raise [REQ-046.3]
- [x] #2 Given an SB unopened card is waiting for an answer, When the learner presses F, C or R, Then Fold, Call or Raise respectively is picked and graded [REQ-046.3]
- [x] #3 Given a BB limpers card is waiting for an answer, When the learner presses K, Then Check is picked and graded; When they press F or C instead, Then no answer is picked and the card is unchanged [REQ-046.3]
- [x] #4 Given a keyboard-only learner on the Advanced drill screen, When they Tab to each answer and press Enter or Space, Then that answer is picked, and every control on the screen is reachable with a visible focus ring [REQ-046.3]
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
1. AdvancedDrill.tsx: F/C/K/R listener over legalAnswers while waiting; aria-keyshortcuts + data-shortcut on buttons
2. app.css: inline letter badge; .advanced-answers padding 8px
3. AdvancedDrill.keys.acceptance.test.tsx (jsdom)
4. Layout-sweep state 'Advanced drill, keyboard only'; README sentence

Full spec: doit/TASK-5.12/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-5.12/qa.md.

Build: F/C/K/R shortcuts on Advanced answers (legal answers only, ignored in form controls/with modifiers), inline letter badges, keyboard-only sweep state, README sentence. Card heights unchanged. Risk noted: pressed Raise at 320px has ~2px horizontal spare locally. Gate PASS.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Advanced cards now answer to F/C/K/R, legal answers only. Keys are ignored with modifiers, in form controls and after the answer. Buttons show inline letter badges, and the row uses tighter padding with nowrap so it fits at 320px. Verified by a new acceptance file (SPEC-01..05), one appended layout-sweep state, and a README sentence. Judge r1 passed 8/8 and branch CI is green, Linux E2E included. Review r1's MAJOR (the badge could wrap at 320px) was fixed. Review the assumptions A-1..A-6; Q-1..Q-3 were auto-accepted. Only NIT: the viewport restore is not in try/finally. The security review was skipped.
<!-- SECTION:FINAL_SUMMARY:END -->
