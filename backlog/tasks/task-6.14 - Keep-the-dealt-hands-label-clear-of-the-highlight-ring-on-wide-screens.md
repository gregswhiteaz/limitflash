---
id: TASK-6.14
title: Keep the dealt hand's label clear of the highlight ring on wide screens
status: To Do
assignee: []
created_date: '2026-12-08T00:17:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.13
parent_task_id: TASK-6
priority: medium
ordinal: 117000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while specifying TASK-6.13 (measured): from 560 px wide (e.g. 1280) the compact tier grid shows one-line 12 px text in 13 px rows, and the 3 px inset --ink-dark highlight ring overlaps the hand-class text by about 3.5 px vertically in every cell. The Advanced compact chart grid shares the same highlight rule and likely has the same overlap (not measured). TASK-6.13 fixed only widths below 560 px.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given Basic feedback at 560 and 1280 px wide, When the dealt hand's cell is inspected, Then the hand-class text box does not intersect the highlight marker and is fully inside the cell
- [ ] #2 Given Advanced feedback with the compact chart grid at 375, 560 and 1280 px, When the dealt hand's cell is inspected, Then its label does not intersect the highlight marker, or the story records with a measurement that it never did
- [ ] #3 Given both feedback screens at 375x667, When the marker change is applied, Then each still fits (#app-root bottom <= 659) and only the dealt cell carries a visible non-colour marker
<!-- AC:END -->
