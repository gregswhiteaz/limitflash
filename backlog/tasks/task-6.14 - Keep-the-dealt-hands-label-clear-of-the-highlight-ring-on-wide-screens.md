---
id: TASK-6.14
title: Keep the dealt hand's label clear of the highlight ring on wide screens
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T00:17:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.13
documentation:
  - doc-94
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
- [x] #1 Given Basic feedback at 560 and 1280 px wide, When the dealt hand's cell is inspected, Then the hand-class text box does not intersect the highlight marker and is fully inside the cell
- [x] #2 Given Advanced feedback with the compact chart grid at 375, 560 and 1280 px, When the dealt hand's cell is inspected, Then its label does not intersect the highlight marker, or the story records with a measurement that it never did
- [x] #3 Given both feedback screens at 375x667, When the marker change is applied, Then each still fits (#app-root bottom <= 659) and only the dealt cell carries a visible non-colour marker
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. app.css: Basic compact marker = bars + padding at every width; Advanced compact marked cell padding 5px 0 + F-1 space savings at every width
2. Re-pin TASK-6.7/6.13 sweep marker checks from 560px; append markerAt helper + Basic (560/1280) and Advanced (375/560/1280) 169-cell entries with fit and greyscale checks
3. README; gates; push branch for Linux-font fit

Full spec: doit/TASK-6.14/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended B), see doit/TASK-6.14/qa.md.

Build: Basic compact marker = bars at every width; Advanced marked cell padding 5px 0 + F-1 space savings; TASK-6.7/6.13 sweep entries re-pinned (nothing dropped); markerAt helper + two appended entries; README. Fit 375x667: Basic 622.4, Advanced 619.4. Gate PASS (218 lines vs 170, warning).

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
Basic now uses the bar marker at every width and Advanced keeps the ring with 5px padding plus reclaimed gaps, so the dealt label clears the marker (1.5/1.93 px) at 375/560/1280. Verified by two new sweep entries over all 169 cells, judge r1 5/5, and green Linux CI. 375x667 fit: Basic 622.4 (unchanged), Advanced 619.4 (was 623.4). Review assumptions A-1..A-3 and the Q-1 B re-pin of the TASK-6.7/6.13 sweep checks. Risk: at 320 px in Chromium one Advanced letter is 0.11 px into the ring side band (pre-existing, out of scope).
<!-- SECTION:FINAL_SUMMARY:END -->
