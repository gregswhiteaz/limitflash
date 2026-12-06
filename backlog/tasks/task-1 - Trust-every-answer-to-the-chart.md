---
id: TASK-1
title: Trust every answer to the chart
status: To Do
assignee: []
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T06:02:00Z'
labels:
  - epic
  - dream-limit-flash
dependencies:
  - TASK-1.1
  - TASK-1.2
  - TASK-1.3
  - TASK-1.4
  - TASK-1.5
  - TASK-1.6
  - TASK-1.7
  - TASK-1.8
  - TASK-1.9
  - TASK-1.10
  - TASK-1.11
  - TASK-1.12
documentation:
  - doc-1
  - doc-2
type: feature
ordinal: 10
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Every answer, tier and grade the learner sees comes from one bundled, verified copy of TLH Trainer's full-ring chart, on a project that checks itself in one command and in CI.

Done when: every child story is Done (this epic depends on all of its stories).

Plan key: E01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The bundled chart is verified against its manifest checksum and decodes all 52 grids x 169 cells [G-1]
- [ ] #2 All 169 tiers and every grade over 47 drillable spots x 169 hands x legal answers match the chart [G-1]
- [ ] #3 Lint, typecheck, unit tests with coverage and e2e run with one command each and in CI on every push
<!-- AC:END -->
