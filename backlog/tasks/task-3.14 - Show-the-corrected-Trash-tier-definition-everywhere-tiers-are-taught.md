---
id: TASK-3.14
title: Show the corrected Trash tier definition everywhere tiers are taught
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T14:52:00Z'
updated_date: '2026-12-08T15:15:00Z'
labels:
  - follow-up
  - feature
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-3.13
documentation:
  - doc-122
parent_task_id: TASK-3
priority: medium
ordinal: 121000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: TASK-3.13 (user decision, 2026-12-08) changed REQ-004.8's Trash definition from "folds everywhere" to "folds outside the big blind", because all 96 trash hands check or call in the big blind. The app still shows the old text in src/core/tier/tier.ts TIER_DEFINITIONS, which feeds lesson 1, the tier view and Basic feedback reasons (REQ-022.2). Playable stays "opens from the middle seats". Several locked tests assert the old text (tier.test.ts, basic-reason.test.ts, lessons.content.test.ts, Learn.test.tsx, Chart.tiers.acceptance.test.tsx); re-pin them to the new wording without dropping any assertion.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given lesson 1, When it lists the five tier definitions, Then Trash reads "folds outside the big blind" and the other four are unchanged
- [x] #2 Given a Trash hand answered in a Basic drill, When the feedback reason shows, Then it reads "Trash: folds outside the big blind."
- [x] #3 Given the tier view of the chart, When the tier definitions are shown, Then Trash reads "folds outside the big blind"
- [x] #4 Given the README and the app source, When searched for "folds everywhere", Then no user-visible text still uses it
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Change TIER_DEFINITIONS.trash in src/core/tier/tier.ts to 'folds outside the big blind'
2. Update README.md tier definition line
3. Re-pin five locked tests (owners TASK-1.3, 6.6, 3.1, 8.4) to the new wording, keeping every assertion
4. Confirm the layout sweep's tier and Chart Tiers states still pass

Full spec: doit/TASK-3.14/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Cross-story locked-test re-pins (user decision TASK-3.13): tier.test.ts (TASK-1.3), basic-reason.test.ts (TASK-6.6), lessons.content.test.ts and Learn.test.tsx (TASK-3.1), Chart.tiers.acceptance.test.tsx (TASK-8.4).

Build: Trash definition in tier.ts and README now 'folds outside the big blind'; five owner tests re-pinned (string swap only); layout sweep tier/legend states pass; gate PASS
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Trash now reads 'folds outside the big blind' (user decision in TASK-3.13) in lesson 1, the Chart Tiers legend, Basic and lesson 1 practice reasons, and the README. One constant changed in src/core/tier/tier.ts; five locked tests (TASK-1.3, 6.6, 3.1, 8.4) were re-pinned by string swaps only. Verified: npm test 904 passed, lint and typecheck clean, grep shows no 'folds everywhere' in src, index.html or README, layout sweep 60 passed. Judge round 1 PASS, review found nothing. Assumptions to review: A-1 to A-4 in the story doc (no new UI test, no sweep edit, history files untouched). Not changed: lesson 3's 'stay out everywhere' line (unopened pots) and historical backlog/dream files. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
