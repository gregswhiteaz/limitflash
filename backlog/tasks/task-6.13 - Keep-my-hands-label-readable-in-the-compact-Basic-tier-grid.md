---
id: TASK-6.13
title: Keep my hand's label readable in the compact Basic tier grid
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T16:12:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.7
references:
  - doc-77
documentation:
  - doc-93
parent_task_id: TASK-6
priority: medium
ordinal: 114000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up from TASK-6.7 (doc-77, judge J-1-01, MEDIUM). Below 560 px the Basic feedback tier grid uses 8 px two-line text, and the 3 px inset highlight outline (outline-offset -3px) covers the top ~3 px of the hand-class text in the highlighted cell (Chromium and WebKit). The learner's own hand is the hardest cell to read. Change the compact highlight so the hand text is fully visible while keeping a non-colour marker, and pin it in the layout sweep (the current check only tests label width > 1 px).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given Basic feedback at 320 and 375 px wide, When the highlighted cell is inspected, Then the hand-class text box does not intersect the highlight marker (outline or border) and is fully inside the cell [REQ-046.2]
- [x] #2 Given the compact tier grid in greyscale, When it is viewed, Then only the dealt hand's cell carries a visible non-colour marker and the Basic feedback still fits at 375x667 (#app-root bottom <= 659) [REQ-046.2, REQ-047]
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. app.css @media (max-width:559px): compact-grid dealt cell uses inset top/bottom 3px --ink-dark bars + padding 5px 0, no outline
2. Re-pin TASK-6.7 sweep marker check below 560px; append 169-cell non-overlap + greyscale + fit state
3. README sentence; gates

Full spec: doit/TASK-6.13/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended A), see doit/TASK-6.13/qa.md.

Build: compact-grid dealt cell below 560px gets two 3px --ink-dark inset bars + padding 5px 0, no outline; TASK-6.7 sweep marker check re-pinned (nothing dropped); appended 169-cell non-overlap/greyscale/fit state; README. Gate PASS.

Branch CI 47948428359 failed the 375x667 fit (667.4 > 659) on Linux fonts: the 5px padding adds ~10px and CI headroom was ~2px. Recorded deviation: marker must add no net height (local tallest <= 625); fix brief F-1.

Follow-up: TASK-6.14 (same overlap at >=560px, Basic and possibly Advanced).

Locked sweep check re-pinned by TASK-6.14 Q-1 (auto-accepted): Basic compact-grid marker from 560px is now the two 3px bars (was the ring); no assertion dropped.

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
Below 560 px the dealt hand marker is now two 3 px bars (padding 5px 0, no outline), so the label is clear by 1.5-1.79 px in all 169 cells at 320/375 px in Chromium and WebKit. Greyscale shows one marker. CI first failed the 375x667 fit on Linux fonts (667.4 vs 659); F-1 reclaimed 14 px of spacing below 560 px and CI run 47950281676 is green. Judge r1 PASS 4/4; 2 review rounds, 1 NIT each. Review A-1..A-4 (5px padding, 559px breakpoint, all-cells sweep, reused fixture). Follow-up: TASK-6.14 for the same overlap at >=560 px. Risk: Basic feedback fit headroom is only about 2 px on CI.
<!-- SECTION:FINAL_SUMMARY:END -->
