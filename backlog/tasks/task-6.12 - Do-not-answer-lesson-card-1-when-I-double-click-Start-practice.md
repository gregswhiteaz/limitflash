---
id: TASK-6.12
title: Do not answer lesson card 1 when I double-click Start practice
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T04:46:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.11
references:
  - doc-51
documentation:
  - doc-52
parent_task_id: TASK-6
priority: high
type: bug
ordinal: 112000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while specifying TASK-6.11 (doc-51). In a real Chromium browser, a double-click on Learn -> Start practice answers lesson card 1, because the first card of a screen is not guarded (TASK-6.11 assumption A-2) and the answers appear where Start practice was. Home -> Basic drill is not affected. Reuse the TASK-6.10/6.11 guard pattern (500 ms, pointer clicks with detail>=1 only, keyboard never guarded).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given I open Learn and double-click Start practice, When lesson card 1 appears, Then it shows unanswered (no feedback, record count unchanged) and the second click answers nothing
- [x] #2 Given lesson card 1 just appeared, When I tap an answer after about 500 ms, Then it is answered normally, exactly once
- [x] #3 Given lesson card 1 just appeared, When I answer with the keyboard (Tab to an answer, Enter or Space) at once, Then it answers immediately and is never delayed
- [x] #4 Given Home -> Basic drill and Advanced drill first cards, When opened, Then behaviour is unchanged unless shown affected in a browser; other screens where a button is replaced in place by answers (for example lesson pages) are checked in Chromium and WebKit at 375x667 and guarded if affected
- [x] #5 The fix reuses useTapGuard from src/ui/tap-guard.ts with no visual change, and grading, records and ticks stay unchanged
- [x] #6 One e2e (or a state in e2e/continue-double-tap.spec.ts) double-clicks Start practice in Chromium and WebKit and fails without the fix; locked e2e that answer card 1 right after opening are re-pinned to press('Enter') where needed and the added e2e time is stated
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. guardFirstCard prop Learn -> LessonPractice -> BasicCardView, set when Start practice is a pointer click (detail >= 1)
2. Unit tests + one e2e double-click on Start practice (Chromium + WebKit)
3. Gates

Full spec: doit/TASK-6.12/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#4: scratch Playwright run (Chromium + WebKit, 375x667) — Start practice double-click answers card 1 (bug confirmed); lesson page Next double-click is not affected; no other in-place answer swaps exist.

Build: guardFirstCard threaded Learn -> LessonPractice -> BasicCardView when Start practice is a pointer click; 4 unit tests + one e2e (Chromium 0.96 s, WebKit 1.5 s); no locked test changed; full e2e 37.9 s; gate PASS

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
Arm the 500 ms tap guard on lesson card 1 when Start practice was a pointer click (detail>0) via optional guardFirstCard prop; keyboard and Home drills unchanged. Verified: unit tests SPEC-01..04, e2e double-click in Chromium+WebKit (+~1-1.5 s per browser), full suite green, judge r1 PASS. Review: one NIT (183 lines vs 150 budget). Assumptions A-1..A-3 to review. Lesson page Next checked: not affected. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
