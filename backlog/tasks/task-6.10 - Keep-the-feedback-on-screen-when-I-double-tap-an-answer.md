---
id: TASK-6.10
title: Keep the feedback on screen when I double-tap an answer
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-07T03:56:00Z'
updated_date: '2026-12-07T04:12:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.3
references:
  - doc-49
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
- [ ] #1 Given a Basic drill card, When I answer and then tap again within a short window (about 500 ms) in the same spot, Then the feedback stays and the next card is not dealt
- [ ] #2 Given an Advanced drill card, When I answer and tap again within that window, Then the feedback stays and the next card is not dealt
- [ ] #3 Given a lesson practice card (including the 5th), When I answer and tap again within that window, Then the feedback stays and the lesson does not move on
- [ ] #4 Given feedback is showing, When I deliberately press Continue (click, tap, Enter or Space) after the window, Then it continues exactly once as today
- [ ] #5 Given an answer was graded, When the guard is active, Then grading, the answer record and the lesson tick are unchanged and written once
- [ ] #6 The guard is covered by a test at the shared Feedback level plus one real-browser e2e check on at least one drill screen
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
<!-- SECTION:NOTES:END -->
