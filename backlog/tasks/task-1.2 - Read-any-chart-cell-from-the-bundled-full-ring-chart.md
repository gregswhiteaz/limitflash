---
id: TASK-1.2
title: Read any chart cell from the bundled full-ring chart
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T06:47:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-6
parent_task_id: TASK-1
priority: high
type: task
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want every answer to come from one verified copy of TLH Trainer's full-ring chart, so that I can trust that LimitFlash teaches exactly what TLH Trainer plays.

Bundle a byte-for-byte copy of limitholdem/src/advice/charts/full-ring.json (format tlh-preflop-chart, version 1, 52 spots, each a 13-row grid of 13 tokens) with a manifest beside it recording source path, version and SHA-256. A test fails when the file's SHA-256 differs from the manifest. Grid tokens: `X` = action X, not borderline, no alternative; `X*/Y` = action X, borderline, alternative Y; letters F/C/R = fold/call/raise. Reading a cell for (seat, situation, hand class) returns action, borderline flag and alternative (or none). The chart is bundled into the build; reading it makes no network request. Enabler (pure logic, no UI): the learner sees this through E01-S11 (chart refresh) and, through E01-S03/E01-S05, every learner card; learner benefit: I can trust that LimitFlash teaches exactly what TLH Trainer plays.

## Requirements covered
- REQ-001 (Must): Bundled full-ring chart — The app shall take every answer, tier, lesson example and chart view from one bundled copy of TLH Trainer's full-ring preflop chart.

Covers: REQ-001

## Notes
Reuse TLH Trainer's parser shape (src/advice/preflop-chart.ts: ChartCell {action, borderline, alternative}, APPLICABLE_SPOTS full-ring order, token split on '/', '*' mark) and hand-class layout (src/advice/hand-class.ts: row = col pair, row < col suited, row > col offsuit; index 0 = A). Import the JSON statically (Vite JSON import) rather than fetching it. SHA-256 of TLH's file at planning time: 985159dcadaa124f6abd45b1eb0cc90be4ead99472f9e2a544685c86e40edcf5 (re-check when copying).

Plan key: E01-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the repository, When the chart test runs, Then the bundled chart has format `tlh-preflop-chart`, version 1 and SHA-256 985159dcadaa124f6abd45b1eb0cc90be4ead99472f9e2a544685c86e40edcf5, and the manifest beside it records that SHA-256, source path `limitholdem/src/advice/charts/full-ring.json` and version 1 [REQ-001.1]
- [x] #2 Given the bundled chart with one byte changed, When the checksum test runs, Then it fails because the SHA-256 differs from the manifest value [REQ-001.2]
- [x] #3 Given the bundled chart, When every cell of all 52 spots x 169 hand classes is read, Then each returns an action (fold, call or raise), a borderline flag and an alternative or none, and all 8,788 match the expected-values fixture [REQ-001.3]
- [x] #4 Given the UTG unopened cell for AJo written `R*/F`, When it is read, Then it reads as action raise, borderline, alternative fold [REQ-001.4]
- [x] #5 Given the UTG unopened cell for AA written `R` and the cell for 72o written `F`, When they are read, Then they read as raise and fold respectively, not borderline, with no alternative [REQ-001.4]
- [x] #6 Given every network API (fetch, XMLHttpRequest) is stubbed to fail the test if called, When the chart is loaded and all 8,788 cells are read, Then reading succeeds and no network request is made [REQ-001.5]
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
1. Copy full-ring.json into src/core/chart with a manifest (source, format, version, sha256) and checksum test
2. Port hand-class grid and strict cell parsing; parseChart validates and throws ChartFormatError
3. chartCell(seat, situation, hand) reader; independent 8,788-row fixture from TLH's parser
4. README 'Bundled chart' section

Full spec: doit/TASK-1.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: bundled full-ring.json (sha256 985159dc…) + manifest + checksum test; hand-class grid, strict parseChart/ChartFormatError, chartCell reader; 8,788-row fixture generated by TLH's parser; gate PASS. DoD#4/#5/#8 met trivially: diff touches no UI, e2e, .github or package.json.

Step 6a: SPEC-11 skip-rule pin added as an AC on TASK-1.12 (chart refresh, touches parseChart). NITs not tracked.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Bundled TLH's full-ring chart byte-for-byte in src/core/chart with a SHA-256 manifest and a checksum test. Added a pure parseChart/readCell reader returning action, borderline flag and alternative. Chart and reader are pure and make no network calls. Verified: npm test 16 passed (src/core 100% lines), lint and typecheck clean, 8,788 cells match a fixture generated with TLH's own parser, e2e 24 passed, CI green, judge PASS, review with no blocking findings. Review assumptions A-1..A-9 (spec §2); all reversible. Follow-up: the SPEC-11 skip-rule test uses valid all-F rows and cannot detect a broken skip.
<!-- SECTION:FINAL_SUMMARY:END -->
