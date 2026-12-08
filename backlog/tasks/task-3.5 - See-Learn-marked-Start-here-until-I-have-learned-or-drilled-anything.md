---
id: TASK-3.5
title: See Learn marked "Start here" until I have learned or answered any card
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.3
  - TASK-4.1
  - TASK-2.5
  - TASK-7.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-60
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 60000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want Home to point me to Learn with "Start here" while I have not completed a lesson or answered a card, so that on a fresh install I know where to begin.

While no lesson is completed and no card is answered, Home marks the Learn entry "Start here" (REQ-010.4). The marker disappears once any card is answered, lesson practice cards included (REQ-010.5): any stored answer record counts, whatever its mode (Basic, Advanced, Focus or Lesson), even when the lesson is not completed. Drill answer records are stored by the deck loop (E07-S03); lesson practice records by E03-S02. Both facts are read from the on-device store (E02-S04). After a progress reset the marker returns (REQ-032.2, tested by E09). If storage is unreadable (E02-S06) the app treats progress as empty.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.

Covers: REQ-010

## Notes
Derive the marker from storage queries (any answer record? any lesson tick?) rather than a separate flag, so reset (E09) restores it automatically.

Plan key: E03-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install (e2e), When Home opens, Then the Learn entry is marked "Start here" [REQ-010.4]
- [x] #2 Given no lesson completed and no card answered, When one Basic drill card is answered in a deck and the learner returns to Home, Then Learn is not marked "Start here" [REQ-010.4, REQ-010.5]
- [x] #3 Given no lesson completed and no card answered, When exactly one lesson 1 practice card is answered and the learner leaves to Home before the lesson is completed, Then Learn is not marked "Start here" [REQ-010.5]
- [x] #4 Given stored state with a completed lesson tick and no answer records, When Home opens, Then Learn is not marked "Start here" [REQ-010.4]
- [x] #5 Given one Basic drill card answered in a deck and the app closed, When the app is launched again, Then Learn is still not marked "Start here" [REQ-010.4, REQ-010.5]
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
1. Home derives startHere from StoredAnswersContext + LessonTicksContext; span + aria-describedby on Learn entry; CSS
2. Acceptance/unit tests (Home.start-here), App.test markup update, one e2e (start-here), one sweep state, README
3. Gates

Full spec: doit/TASK-3.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: Home derives the Start here marker from session answers + lesson ticks; span + aria-describedby; CSS; tests (Home.start-here), App.test markup, one e2e (start-here), one sweep state, README; gate PASS; full e2e 49 s.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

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
Home now shows 'Start here' on the Learn entry while the session holds no answer record and no lesson tick; derived from existing contexts, nothing new stored. Verified: npm test 466 passed, e2e 328 passed/0 failed, judge PASS 10/10, review 1 NIT. Review assumptions A-1..A-6 and auto-accepted Q-1 (marker placement, text, accessibility; one additive layout-sweep state). Follow-up: TASK-9.12 reset must refresh session providers so the marker returns (already noted there).
<!-- SECTION:FINAL_SUMMARY:END -->
