---
id: TASK-1.19
title: >-
  Make the base-path Basic drill e2e wait for Continue focus before pressing
  Enter
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T05:50:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - infra
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-2.13
documentation:
  - doc-102
parent_task_id: TASK-1
priority: medium
ordinal: 118000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Branch CI run 47994602811 (TASK-2.13) failed once in webkit-375x667 at e2e/pages-base-path.spec.ts:86: after pressing Enter on Continue the feedback status was still shown (toHaveCount(0) got 1). Re-running passed and 300 local repeats on main did not reproduce it. Likely race under CI load: the test waits only for Continue to be visible, but Feedback.tsx focuses Continue and attaches its Enter handler in a useEffect, so an early Enter does nothing. Caused a real red CI run, so it is tracked.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the base-path Basic drill journey, When it presses Enter to continue, Then it first waits until Continue is focused (or otherwise waits for the handler to be ready) without weakening any assertion
- [x] #2 Given the journey runs with --repeat-each=50 in webkit-375x667 under parallel load, When it finishes, Then every run passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. pages-base-path.spec.ts: assert Continue is focused before pressing Enter (keep toBeVisible)
2. One-off: --repeat-each=50 in webkit-375x667, 100 passed

Full spec: doit/TASK-1.19/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: no ask items; test-only.

Build: toBeFocused() wait before Enter on Continue in pages-base-path.spec.ts; 50x repeat in webkit-375x667 = 100 passed. Gate PASS.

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
Added a toBeFocused() wait on Continue before pressing Enter in e2e/pages-base-path.spec.ts, to remove a WebKit flake seen in TASK-2.13's CI run 47994602811. Verified: judge r1 PASS, 50x WebKit repeat gave 100 passed (builder and judge), and a mutation check (focus call at Feedback.tsx:87 removed) fails at toBeFocused(). Review had 1 NIT. Caveat: React flushes the focus and listener effects together, so the race may not have caused the original failure. A repeat failure will now name the failing step. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
