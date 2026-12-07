---
id: TASK-6.13
title: Keep my hand's label readable in the compact Basic tier grid
status: To Do
assignee: []
created_date: '2026-12-07T16:12:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.7
references:
  - doc-77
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
- [ ] #1 Given Basic feedback at 320 and 375 px wide, When the highlighted cell is inspected, Then the hand-class text box does not intersect the highlight marker (outline or border) and is fully inside the cell [REQ-046.2]
- [ ] #2 Given the compact tier grid in greyscale, When it is viewed, Then only the dealt hand's cell carries a visible non-colour marker and the Basic feedback still fits at 375x667 (#app-root bottom <= 659) [REQ-046.2, REQ-047]
<!-- AC:END -->
