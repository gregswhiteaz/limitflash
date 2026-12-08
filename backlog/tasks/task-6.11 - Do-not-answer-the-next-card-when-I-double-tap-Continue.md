---
id: TASK-6.11
title: Do not answer the next card when I double-tap Continue
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T04:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.10
references:
  - doc-50
documentation:
  - doc-51
parent_task_id: TASK-6
type: bug
ordinal: 111000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while specifying TASK-6.10 (doc-50), which guards the feedback against a double-tap on an ANSWER. The reverse case remains: a double-click on Continue continues on the first click, then the next card's answer buttons appear where Continue was, and the second click answers the next card by accident, so the learner is graded on a card they never read. In the Basic drill and lesson practice BasicCardView swaps the answer group and Feedback in the same place (src/ui/BasicDrill.tsx:66-85), so this applies. In the Advanced drill the answers stay above the feedback, but the table diagram returns on the next card and may push the answers under Continue's old position; confirm in a browser at 375x667 before deciding the Advanced fix. Reuse the TASK-6.10 guard pattern (500 ms window, pointer clicks with detail>=1 only, keyboard never guarded, no visual change).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a Basic drill card showing feedback, When I double-click Continue (second click within about 500 ms of the next card appearing), Then the next card is dealt once and is NOT answered by the second click
- [x] #2 Given a lesson practice card showing feedback (including the 4th to 5th card), When I double-click Continue, Then the next card appears unanswered and the position and record count advance by one only
- [x] #3 Given an Advanced drill card showing feedback, When I double-click Continue, Then the next card is not answered by the second click (first confirm in a browser whether the layout lets it happen; if it cannot, record that in the task and pin it with a test)
- [x] #4 Given a new card was just shown, When I tap an answer after the window (about 500 ms) has passed, Then it is answered normally, exactly once
- [x] #5 Given a new card was just shown, When I answer with the keyboard (Tab to an answer, Enter or Space) at once, Then it answers immediately and is never delayed
- [x] #6 The guard has a unit test with fake timers at the card-view level (499/500 ms boundary, pointer vs keyboard) and one real-browser e2e double-click on Continue in Chromium and WebKit that fails without the fix
- [x] #7 The TASK-6.10 answer-side guard, grading, answer records and lesson ticks are unchanged and written once; locked tests stay green and any added e2e cost is stated
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. src/ui/tap-guard.ts useTapGuard/isGuardedTap reusing TAP_GUARD_MS
2. BasicCardView guards the answers on each mount after a Continue; AdvancedCardView optional guardAnswers re-arming per card
3. Unit tests (fake timers), one e2e double-click on Continue (Chromium + WebKit); locked e2e re-pinned to press('Enter') (Q-1); README
4. Gates

Full spec: doit/TASK-6.11/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#3: confirmed in Chromium and WebKit (60 cards each at 375x667, 390x844, 1280x800, 320x568) that Continue never overlaps the next Advanced card's answers (gap >= 104 px; 65 px at 320x568, table diagram returns under Continue), so Advanced is not affected today; guarded anyway and pinned by a unit test (A-3).

Build: useTapGuard hook; Basic/lesson answers guarded 500 ms after each Continue, Advanced guarded per card; unit tests + one e2e (Chromium/WebKit); locked e2e re-pinned to press('Enter') (Q-1); README; gate PASS. e2e cost: basic-drill-seed 26.9/28.3 s -> 0.85/1.7 s; new spec 2.1/2.8 s; full suite 38.9 -> 37.7 s.

AC#3: Advanced drill is not affected today (Continue never overlaps next card's answers, gap >= 104 px, 65 px at 320x568); guarded anyway and pinned by a unit test. Follow-up for Learn -> Start practice double-click: TASK-6.12.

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
Guarded the answers after Continue (Basic drill, lesson practice, Advanced) with a shared useTapGuard (500 ms, pointer only, keyboard never delayed), so a double-click on Continue no longer answers the next card. Verified: npm test 380 passed, full e2e 200 passed (red-checked on old code, Chromium+WebKit), judge r1 PASS. E2E cost: basic-drill-seed 26.9 s -> 0.85 s after re-pinning 4 locked clicks to Enter (Q-1); suite 38.9 -> 37.3 s. Review assumptions A-1..A-5 in doc-51. Advanced drill unaffected today (guarded anyway). Follow-up: TASK-6.12 (Start practice double-click answers lesson card 1).
<!-- SECTION:FINAL_SUMMARY:END -->
