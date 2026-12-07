---
id: TASK-3.3
title: See a tick on a lesson once I finish its practice cards
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-07T03:55:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.2
  - TASK-2.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 31000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a lesson marked completed with a tick on the Learn screen when I finish its 5 practice cards, so that I can see which lessons I have done.

Finishing a lesson's practice cards means answering all 5, whatever their grades (REQ-012.4). The tick is stored with the lesson ticks in the on-device store (E02-S04) and survives restarts. Leaving a lesson before the 5th practice card is answered does not complete it. After finishing, the learner sees that the lesson is completed and returns to the Learn screen. Ticks are deleted only by a progress reset (REQ-032, E09).

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.

Covers: REQ-012

## Notes
Store ticks as {lessonId, completedAt}; the first completion time is kept on replays.

Plan key: E03-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given lesson 1 not completed, When the learner answers all 5 practice cards and continues past the last feedback (e2e), Then the Learn screen shows lesson 1 with a tick [REQ-012.4]
- [x] #2 Given lesson 1's practice with all 5 cards answered Wrong, When the 5th card is answered, Then lesson 1 is still marked completed with a tick [REQ-012.4]
- [x] #3 Given lesson 1's practice with 4 of 5 cards answered, When the learner leaves the lesson for the Learn screen, Then lesson 1 shows no tick [REQ-012.4]
- [x] #4 Given lesson 1 completed, When the app is closed and launched again (e2e restart), Then the Learn screen still shows lesson 1 with a tick [REQ-012.4]
- [x] #5 Given only lesson 1 completed, When the Learn screen opens, Then only lesson 1 has a tick and the tick is not conveyed by colour alone (it has a text label such as "Completed" for assistive technology) [REQ-012.4]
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
1. Lesson tick store helpers {lessonId, completedAt} (first completion kept) chained after the 5th answer's save
2. LessonTicks provider under StorageGate (loaded ticks + live updates)
3. Learn: tick icon + 'Completed' (aria-describedby), status line '<title> completed'
4. Component/unit tests, one e2e journey (complete + restart), one additive sweep state, README
5. Gates

Full spec: doit/TASK-3.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: lesson ticks {lessonId, completedAt} saved after the 5th answer (first completion kept), LessonTicksProvider under StorageGate, Learn tick + 'Completed' + status line, one e2e journey (complete + restart), additive sweep state, README; gate PASS
<!-- SECTION:NOTES:END -->
