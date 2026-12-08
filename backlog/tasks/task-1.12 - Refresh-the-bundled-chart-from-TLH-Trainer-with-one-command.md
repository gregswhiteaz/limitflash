---
id: TASK-1.12
title: Refresh the bundled chart from TLH Trainer with one command
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T13:40:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-1.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-121
parent_task_id: TASK-1
priority: low
type: feature
ordinal: 82000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a developer, I want to copy TLH Trainer's latest full-ring chart into LimitFlash with one command, so that the bundled copy stays in step with TLH Trainer.

`npm run chart:refresh -- <path to TLH Trainer>` copies src/advice/charts/full-ring.json and writes its version and SHA-256 to the manifest. It fails with a message when the file's format is not `tlh-preflop-chart` version 1, and then leaves the bundled chart and manifest unchanged.

## Requirements covered
- REQ-056 (Could): Chart refresh tool — When the developer runs the chart refresh command with a path to TLH Trainer, the tool shall copy the full-ring chart and update the manifest.

Covers: REQ-056

## Notes
Run with node's TS loader like TLH's tools (node --import ./tools/.../resolve-ts.js). Tooling test in a temp directory.

Plan key: E01-S11 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a temp copy of TLH Trainer whose full-ring chart is format `tlh-preflop-chart` version 1, When `npm run chart:refresh -- <path>` runs, Then the bundled chart becomes a byte-for-byte copy, the manifest records version 1 and the new SHA-256, and the checksum test passes [REQ-056.1]
- [x] #2 Given a source chart whose format is not `tlh-preflop-chart`, When the command runs, Then it exits non-zero with a message naming the expected format and the bundled chart and manifest are unchanged [REQ-056.2]
- [x] #3 Given a source chart of format `tlh-preflop-chart` version 2, When the command runs, Then it exits non-zero with a message naming the expected version 1 and the bundled chart and manifest are unchanged [REQ-056.2]
- [x] #4 Given a chart whose 12-token MP raise row and one row of a 12-row HJ limpers grid each contain an invalid token X, When parseChart runs, Then it reports exactly the row-count problems for those rows and no token problem for their cells (the skip rule from TASK-1.2 SPEC-11 is pinned)
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 README documents `npm run chart:refresh -- <path>`
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. tools/chart/refresh.ts + resolve-ts.js; npm run chart:refresh (validate in memory with parseChart, temp-then-rename, restore on failure)
2. Tooling test in temp project/TLH dirs; real chart untouched
3. chart.test.ts skip-rule test uses invalid X in the skipped rows (AC#4)
4. README row and follow-up steps

Full spec: doit/TASK-1.12/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-1.2 follow-up (review MINOR: SPEC-11 skip-rule test used all-valid F rows, so it could not fail for a broken skip).

Autopilot: Q-1 auto-accepted (recommended), see doit/TASK-1.12/qa.md.

Build: tools/chart/refresh.ts + resolve-ts.js; npm run chart:refresh (validates with parseChart in memory, temp-then-rename, restores chart if manifest rename fails, writes only its own chart folder); tooling test in temp dirs; chart.test.ts skip-rule test now has invalid X in skipped rows (fails if either skip return is removed); README. Real chart/manifest untouched. Gate PASS.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added npm run chart:refresh -- <path>, which validates TLH's full-ring.json (JSON.parse, then parseChart) and atomically rewrites the bundled chart and manifest, restoring on failure. Verified: judge r1 PASS (real command in a temp project copy, mutation check for AC#4), tooling test, branch CI green. Also hardened the chart.test.ts skip-rule test. Review assumptions A-1 to A-6. Risks: no test for restore after a failed manifest rename; symlinked sources are followed; a changed chart fails npm test until the SHA and expected.tsv are updated by hand (Q-1, deliberate); line budget 382 vs 300.
<!-- SECTION:FINAL_SUMMARY:END -->
