---
id: TASK-1.3
title: Compute every hand's tier from the chart
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T15:09:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-7
parent_task_id: TASK-1
priority: high
type: task
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want each hand's Basic tier derived from the same chart as the Advanced answers, so that Basic and Advanced modes can never disagree.

Tiers in order Premium, Strong, Playable, Speculative, Trash; each of the 169 hand classes gets exactly one. Premium = action raise in UTG+1 raise. Strong = not Premium, raise in UTG unopened. Playable = not Premium/Strong, raise in HJ unopened. Speculative = none of the above, call or raise in CO unopened, BTN unopened, or any limpers spot from UTG+1 to BTN. Trash = every other hand. Chart v1 counts: 6/14/21/32/96. Each tier has a one-line definition used wherever tiers are taught (lessons, reasons, tier view): Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere". Enabler (pure logic, no UI): the learner sees this through E03-S01, E06-S05, E07-S13, E08-S02, E08-S04; learner benefit: Basic and Advanced modes can never disagree.

## Requirements covered
- REQ-004 (Must): Tiers derived from the chart — The app shall assign each of the 169 hand classes exactly one tier computed from the chart by the rules in this requirement.

Covers: REQ-004

## Notes
Golden table can be generated once from chart v1 and committed; the test recomputes from the chart and compares. Pure module, no UI.

Plan key: E01-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given AA, whose action in the UTG+1 raise spot is raise, When its tier is computed, Then it is Premium [REQ-004.1]
- [x] #2 Given AQs, whose action is call in UTG+1 raise and raise in UTG unopened, When its tier is computed, Then it is Strong [REQ-004.2]
- [x] #3 Given KQo, which is not Premium or Strong and raises in HJ unopened, When its tier is computed, Then it is Playable [REQ-004.3]
- [x] #4 Given 76s, which is none of the above and calls or raises in the CO unopened, BTN unopened or a UTG+1-to-BTN limpers spot, When its tier is computed, Then it is Speculative [REQ-004.4]
- [x] #5 Given 72o, which meets none of the Premium, Strong, Playable or Speculative rules, When its tier is computed, Then it is Trash [REQ-004.5]
- [x] #6 Given chart version 1, When the tiers of all 169 hand classes are computed, Then each hand has exactly one tier, the result matches the golden tier table, and the counts are Premium 6, Strong 14, Playable 21, Speculative 32, Trash 96 [REQ-004.6, REQ-004.1, REQ-004.2, REQ-004.3, REQ-004.4, REQ-004.5]
- [x] #7 Given the tier definitions, When each tier's definition is read, Then Premium is "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers" and Trash "folds everywhere" [REQ-004.8]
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
1. src/core/tier/tier.ts: ordered rules premium>strong>playable>speculative, else trash; only cell.action read
2. Golden 169-row tier table generated from TLH's cell fixture
3. Acceptance + synthetic-chart unit tests (counts 6/14/21/32/96)

Full spec: doit/TASK-1.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: src/core/tier (tierOf, computeTiers, TIER_SETTING_SPOTS, definitions), golden 169-row table from TLH fixture, 16 tests; gate PASS. DoD#4/#5/#7/#8 met trivially: no UI, e2e, .github, package or README change.

Step 6a: no new tasks; implementation hints noted on TASK-1.4 and TASK-2.4 (below the tracking bar). NITs not tracked.

TASK-3.14: re-pin the Trash definition to 'folds outside the big blind' (user decision TASK-3.13 Q-1); string swap only, assertion count unchanged (user-approved in TASK-3.13).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added src/core/tier (tier.ts, golden full-ring.tiers.tsv, acceptance and unit tests): computes every hand's Basic tier from the bundled chart via chartCell, so Basic and Advanced share one source. Chart v1 counts are 6/14/21/32/96. Verified: 32 tests pass, 100% line coverage, lint, typecheck, e2e 24 passed, CI green, Judge PASS round 1, review with no blocking findings (2 NITs). Assumptions A-1..A-6 (folder, lowercase tier ids, TSV golden format, optional chart param, exported TIER_SETTING_SPOTS, no README change) to review. Follow-ups: confirm persisted tier ids in TASK-2.4; TASK-1.4 reuses TIER_SETTING_SPOTS.
<!-- SECTION:FINAL_SUMMARY:END -->
