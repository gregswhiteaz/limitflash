---
id: TASK-3.14
title: Show the corrected Trash tier definition everywhere tiers are taught
status: To Do
assignee: []
created_date: '2026-12-08T14:52:00Z'
labels:
  - follow-up
  - feature
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-3.13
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
- [ ] #1 Given lesson 1, When it lists the five tier definitions, Then Trash reads "folds outside the big blind" and the other four are unchanged
- [ ] #2 Given a Trash hand answered in a Basic drill, When the feedback reason shows, Then it reads "Trash: folds outside the big blind."
- [ ] #3 Given the tier view of the chart, When the tier definitions are shown, Then Trash reads "folds outside the big blind"
- [ ] #4 Given the README and the app source, When searched for "folds everywhere", Then no user-visible text still uses it
<!-- AC:END -->
