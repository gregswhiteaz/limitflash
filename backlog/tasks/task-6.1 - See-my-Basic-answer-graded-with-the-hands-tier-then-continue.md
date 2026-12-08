---
id: TASK-6.1
title: See my Basic answer graded with the hand's tier, then continue
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-4.1
  - TASK-1.4
  - TASK-2.1
  - TASK-2.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-14
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see how my tier pick was graded against the hand's chart tier, so that I learn the right tier at the moment I get it wrong.

Walking-skeleton feedback for a Basic card dealt by E04-S01 and graded by E01-S04. After the pick the feedback replaces the answer buttons and shows the grade as text (Correct, Acceptable or Wrong; "Major" next to a Major Wrong), the learner's picked tier and the hand's tier (the chart answer for a Basic card). For a boundary hand Basic feedback shows only these two tiers; no "also OK" tier is shown (REQ-021.7). The next card appears only when the learner continues: a Continue control, a tap anywhere on the feedback, or Enter or Space on a keyboard. It never advances on its own. Colour, icon, reason, tier grid and motion come in later E06 stories.

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.

Covers: REQ-021

## Notes
Build one feedback component that takes the shared grade object {grade, major} from E01-S04/E01-S08 so the Advanced feedback (E06-S02) reuses it. Ignore the key press that submitted the answer so it does not also continue.

Plan key: E06-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a Basic card for AA (tier Premium), When the learner picks Premium, Then the feedback shows the grade text "Correct", the picked tier Premium and the hand's tier Premium [REQ-021.1, REQ-021.2]
- [x] #2 Given a Basic card for AA (tier Premium), When the learner picks Strong, Then the feedback shows "Wrong" without "Major", the picked tier Strong and the hand's tier Premium; and in a second run picking Playable, Then it shows "Wrong" with "Major" next to it [REQ-021.1, REQ-021.2]
- [x] #3 Given a Basic card for JJ (Premium, boundary hand), When the learner picks Strong, Then the feedback shows "Acceptable", the picked tier Strong and the hand's tier Premium, and no other tier and no "also OK" text appears [REQ-021.1, REQ-021.2, REQ-021.7]
- [x] #4 Given the feedback is shown, When 10 seconds pass with no input, Then the same feedback is still shown and no new card has been dealt [REQ-021.6]
- [x] #5 Given the feedback is shown, When the learner activates Continue, Then a new Basic card with five unanswered tier answers is shown [REQ-021.6]
- [x] #6 Given the feedback is shown, When the learner taps anywhere on the feedback area outside Continue, Then a new Basic card is shown [REQ-021.6]
- [x] #7 Given the feedback is shown, When the learner presses Enter, or in a second run presses Space, Then a new Basic card is shown exactly once (one key press deals one card) [REQ-021.6]
- [x] #8 Given the deployed preview build (e2e smoke), When the learner opens Home, picks Basic drill, answers the dealt card and activates Continue, Then graded feedback with the hand's tier was shown and a new Basic card with five unanswered tier answers is dealt [REQ-021.1, REQ-021.6]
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
1. Reusable Feedback component (grade line, Your pick / Hand's tier lines, Continue)
2. BasicDrill: show Feedback after a pick; Continue, tap or Enter/Space deals exactly one new card from the same stream
3. Component tests with fake timers (no auto-advance); key-repeat guard
4. Re-pin BasicDrill test, the base-path journey and the sweep's graded state (unlocked under owners)

Full spec: doit/TASK-6.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: reusable Feedback component (grade line, Your pick, Hand's tier, Continue); next card only on Continue/tap/Enter/Space from one seeded stream; locked tests re-pinned under owners. Gate PASS. Branch runs in doit/TASK-6.1/changes.md.

Step 6a: AC#13 added to TASK-4.4 (modifier keys must not continue). Not tracked: listener re-add per render, redundant toBeTruthy, duplicated CSS.

Locked test e2e/layout-sweep.spec.ts unlocked for TASK-2.7 (append-only: four sweep states + one import; auto-accepted in autopilot).

Locked test(s) unlocked by TASK-3.1 Q-3 (auto-accepted, autopilot): Learn added to production Home; append-only/count-update edits only, no assertion removed. See doit/TASK-3.1/qa.md.

Locked test src/ui/BasicDrill.test.tsx:125 unlocked by TASK-4.3 Q-3 (autopilot): the hole cards are now SVG, so 'no svg' became 'no img/canvas, and every svg inside a [data-card] card'. See doit/TASK-4.3/qa.md.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

TASK-6.2 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for additive changes only (two waits + one new feedback state).

TASK-6.3 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.5: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.6: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.6 Q-1 (auto-accepted): BasicDrill.feedback.test.tsx JJ test re-pinned to expect the hand tier twice (tier line + reason); no check removed.

TASK-3.2: e2e/layout-sweep.spec.ts unlocked for additive lesson-practice states.

TASK-3.3: e2e/layout-sweep.spec.ts unlocked for one additive state.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

TASK-7.7 Q-1 (autopilot): locked button-list test re-pinned by value only to include the new 'End deck' button; no assertion dropped.

TASK-8.1 (autopilot): locked test re-pinned to include the new Chart activity entry; no assertion dropped.

TASK-9.1 (autopilot): locked test re-pinned to include the new Progress activity entry; no assertion dropped.

TASK-6.7 re-pinned BasicDrill.feedback.test.tsx 'JJ picked Strong…': tier words counted with the feedback tier grid table removed (grid adds 169 tier names). No assertion dropped.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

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
Basic drill now shows feedback after a pick: grade line, Your pick, Hand's tier and a Continue button; the next card is dealt only on Continue, a tap on the feedback, or Enter/Space, never on a timer. Reusable src/ui/Feedback.tsx for TASK-6.2. Verified: 81 unit tests, 54 e2e passed, judge PASS 15/15 in Chromium and WebKit, review no blockers. Assumptions A-1..A-6 and auto-accepted Q-1/Q-2 need review. Follow-up: Ctrl/Cmd/Alt+Enter also continues and swallows the browser shortcut (add AC to TASK-4.4).
<!-- SECTION:FINAL_SUMMARY:END -->
