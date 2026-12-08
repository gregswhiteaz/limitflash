---
id: TASK-6.10
title: Keep the feedback on screen when I double-tap an answer
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T03:56:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.3
references:
  - doc-49
documentation:
  - doc-50
parent_task_id: TASK-6
priority: high
type: bug
ordinal: 110000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found by the TASK-3.3 judge in a real browser. After answering a practice card, the answer buttons are replaced by the feedback block, and its Continue button appears in the same place. A quick second tap (double-click) lands on the feedback and continues at once, so the learner never reads the feedback. In src/ui/Feedback.tsx the whole feedback section has onClick={onContinue}; Feedback is shared by BasicCardView (BasicDrill and LessonPractice) and AdvancedDrill, so all three screens are affected. The answer record and lesson tick are still written once. Doc: doc-49.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a Basic drill card, When I answer and then tap again within a short window (about 500 ms) in the same spot, Then the feedback stays and the next card is not dealt
- [x] #2 Given an Advanced drill card, When I answer and tap again within that window, Then the feedback stays and the next card is not dealt
- [x] #3 Given a lesson practice card (including the 5th), When I answer and tap again within that window, Then the feedback stays and the lesson does not move on
- [x] #4 Given feedback is showing, When I deliberately press Continue (click, tap, Enter or Space) after the window, Then it continues exactly once as today
- [x] #5 Given an answer was graded, When the guard is active, Then grading, the answer record and the lesson tick are unchanged and written once
- [x] #6 The guard is covered by a test at the shared Feedback level plus one real-browser e2e check on at least one drill screen
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Feedback tap guard: TAP_GUARD_MS=500, data-tap-guard attribute + pointer-events:none for 500 ms after mount; pointer clicks (detail>=1) ignored while set; keyboard/programmatic never guarded
2. Feedback-level + Basic/Advanced/lesson double-tap component tests (fake timers); one e2e dblclick check at 375x667
3. basic-drill-seed.spec.ts timeout (Q-1); README
4. Gates

Full spec: doit/TASK-6.10/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: 500 ms tap guard in Feedback (data-tap-guard + pointer-events:none; pointer clicks ignored, keyboard/programmatic not); component tests for Basic/Advanced/lesson; one e2e dblclick check; basic-drill-seed timeout (Q-1); README; gate PASS. Recorded deviation: SPEC-03 checks deal 2 by its action line and legal answers (no separate seat/situation field). Cost: basic-drill-seed e2e now ~27 s per browser (was ~4 s).

Follow-up created: TASK-6.11 (double-tap on Continue answers the next card).

TASK-7.15 (auto-accepted): locked e2e re-pinned to deck-order expected values (drill routes now deal 20-card decks); no assertion removed.

TASK-7.7 Q-1 (autopilot): locked button-list test re-pinned by value only to include the new 'End deck' button; no assertion dropped.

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
Added a 500 ms tap guard to the shared Feedback component (data-tap-guard attribute set on mount, pointer-events none, clicks with detail>=1 ignored while set), so a double-tap on an answer no longer skips the feedback in the Basic drill, lesson practice (incl. 5th card) and Advanced drill. Keyboard Enter/Space and programmatic clicks are never guarded. Verified: npm test 373 passed, lint/typecheck clean, full Playwright 198 passed, new Feedback-level and screen-level tests plus a Chromium/WebKit e2e that fails without the fix; Judge r1 PASS on all 6 ACs. Assumptions to review: A-1..A-4 and Q-1 (auto-accepted: e2e/basic-drill-seed.spec.ts unlocked under TASK-4.2 for one test.setTimeout(60_000) line) - see doc-50. Risks/follow-ups: basic-drill-seed now ~27 s per browser (e2e critical path, no failure); the reverse double-tap on Continue is tracked as TASK-6.11. Doc: doc-50.
<!-- SECTION:FINAL_SUMMARY:END -->
