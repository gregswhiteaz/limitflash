---
id: TASK-1.15
title: Keep the 10,000-story raise test inside CI's time limit
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T22:47:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-5.2
references:
  - doc-35
documentation:
  - doc-36
parent_task_id: TASK-1
ordinal: 108000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Main CI run 47711748297 (e4db672) failed once: src/core/deal/advanced-card.raise.test.ts '10,000 prior actions per raise spot...' took 5623 ms under coverage, past vitest's 5000 ms default; the re-run passed. The test is locked by TASK-5.2. Fix the timing without weakening any assertion or lowering the 10,000-per-spot count (e.g. a per-test timeout, or a faster check).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given main CI's unit job with coverage, When the TASK-5.2 raise acceptance tests run, Then none can exceed its time limit at the current 10,000-stories-per-spot count (a per-test timeout with at least 3x headroom over the slowest CI time seen, or a faster implementation)
- [x] #2 Given the change, When the test file is diffed, Then no assertion is removed or loosened and the draw counts are unchanged (unlock under TASK-5.2 with a reason)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add DRAW_TEST_TIMEOUT_MS = 30_000 to advanced-card.raise.test.ts
2. Pass it to the three 10,000-draw tests
3. npm test green; diff shows no assertion change

Full spec: doit/TASK-1.15/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build blocked: Prettier expands it(name, fn, IDENT). Spec revised (A-2) to a bare 30_000 literal per call; recorded deviation from first locked spec.

Build: 30_000 ms timeout on the three 10,000-draw tests in advanced-card.raise.test.ts; gate PASS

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
Added a 30,000 ms per-test timeout (5.3x the 5623 ms CI worst case) to the three 10,000-draw tests in advanced-card.raise.test.ts; no assertion, seed or DRAWS change (7 lines, unlocked under TASK-5.2). Verified: npm test with coverage 257/257, lint, typecheck pass; judge PASS round 1; review clean. Assumptions to review: 30 s value, bare literal instead of a constant (Prettier), classifier test also covered. Risk: a real hang now fails at 30 s, not 5 s. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
