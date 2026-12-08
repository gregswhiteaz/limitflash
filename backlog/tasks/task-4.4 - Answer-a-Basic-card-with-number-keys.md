---
id: TASK-4.4
title: Answer a Basic card with number keys
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-4.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-92
parent_task_id: TASK-4
priority: medium
type: feature
ordinal: 42000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner on a Mac, I want to pick a tier with the keys 1 to 5, so that I answer at full speed without reaching for the mouse.

Keyboard shortcuts for Basic answers: 1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash; each shortcut is shown on its button. Every control on the Basic drill screen also works by keyboard alone (Tab focus, Enter/Space to activate). Advanced shortcuts (F, C or K, R) are E05's.

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Ignore shortcuts while a modifier key (Cmd/Ctrl/Alt) is held so browser shortcuts keep working.

Plan key: E04-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a Basic card is waiting for an answer, When the learner presses 1, 2, 3, 4 or 5, Then Premium, Strong, Playable, Speculative or Trash respectively is picked and graded [REQ-046.3]
- [x] #2 Given a Basic card is shown, When the learner reads the answer buttons, Then each shows its shortcut: 1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash [REQ-046.3]
- [x] #3 Given a Basic card is waiting for an answer, When the learner presses 0, 6 or F, Then no answer is picked and the card is unchanged [REQ-046.3]
- [x] #4 Given a keyboard-only learner on the Basic drill screen, When they Tab to each answer and press Enter or Space, Then that tier is picked, and every control on the screen is reachable with a visible focus indicator [REQ-046.3]
- [x] #5 Given the feedback is shown, When the learner presses Enter or Space while Ctrl, Cmd or Alt is held, Then no new card is dealt and the key's default browser action is not prevented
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
1. src/ui/keys.ts hasCommandModifier; TierAnswers listens for 1-5 (no repeat/IME/modifiers), badges via CSS ::before, aria-label + aria-keyshortcuts
2. Feedback Enter/Space modifier guard (AC#5); lesson practice gets the same (A-1)
3. Acceptance tests, appended keyboard-only sweep state, README; gates

Full spec: doit/TASK-4.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#13 added from TASK-6.1 follow-up (judge J-1-01: modifier+Enter/Space also continues and swallows browser shortcuts; fix at src/ui/Feedback.tsx; doc-14).

Autopilot: Q-1..Q-2 auto-accepted (recommended), see doit/TASK-4.4/qa.md.

Build: keys.ts hasCommandModifier; TierAnswers 1-5 listener (no repeat/IME/modifiers), CSS key badges with aria-label + aria-keyshortcuts; Feedback modifier guard (AC#5, also Advanced); lesson practice covered; appended keyboard-only sweep state; README. Gate PASS (~346 lines vs 300, warning). SPEC-08 grep count is 2 (phrase pre-existed in the Tiers paragraph); judge on substance.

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
Keys 1-5 now answer a Basic card (deck, stream, lesson 1 practice); each answer button shows its key via a CSS badge, with accessible name unchanged plus aria-keyshortcuts. Ctrl/Cmd/Alt combos are left to the browser, including Enter/Space continue in Feedback (also the keyboard-click path found by judge r1). Verified: unit acceptance tests, new keyboard-only layout-sweep state, axe 0 issues, Chromium and WebKit; judge r2 PASS 9/9. Review: assumptions A-1..A-6, Q-1/Q-2 (CSS badge, name = tier). Real VoiceOver untested (low risk). Scope ~375 lines vs 300 budget. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
