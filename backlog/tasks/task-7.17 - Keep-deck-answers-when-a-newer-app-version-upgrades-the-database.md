---
id: TASK-7.17
title: Keep deck answers when a newer app version upgrades the database
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T08:17:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
  - follow-up
milestone: m-2
dependencies:
  - TASK-7.10
documentation:
  - doc-112
parent_task_id: TASK-7
priority: medium
ordinal: 119000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up from TASK-7.10 Q-2 (spec codebase finding). If a new build raises the IndexedDB version while another window is mid-deck, that window's connection is closed (src/storage/progress-store.ts:185-188); reopening at the old version fails and the deck's answer writes are only logged and dropped (src/ui/deck-run.ts:42,149,168,231). No schema bump is planned yet, so it is latent, but it is real data loss once one ships. Fix before the next DB version bump.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a window mid-deck on build N and another window opens build N+1 with a higher IndexedDB version, When the old window answers its next card, Then the answer is not silently lost: it is saved, or the learner is told to reload before continuing
- [x] #2 Given the versionchange is simulated in a unit test, When deck-run records an answer after the close, Then the test fails if the write is only logged and dropped
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. ProgressStore: superseded() / onSuperseded() set only by versionchange; memory store stubs
2. deck-run: no feedback when the answer save fails because the store is superseded
3. StorageGate: blocking notice 'LimitFlash was updated in another window' with Reload via UpdateNoticeContext.reload
4. Tests (fake-indexeddb version 3 takeover), one layout-sweep state, README

Full spec: doit/TASK-7.17/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-7.17/qa.md.

Build: ProgressStore superseded()/onSuperseded() set by versionchange only; deck-run shows no feedback for an answer whose save failed after takeover; StorageGate blocking 'LimitFlash was updated in another window' notice with Reload; acceptance tests; one sweep state (notice bottom 285/667). Gate PASS.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added ProgressStore superseded()/onSuperseded(), set only by versionchange. Deck-run now shows no feedback for an answer that could not be saved after a takeover (REQ-028.1 kept). StorageGate shows a blocking 'LimitFlash was updated in another window / Reload' notice with stored progress kept. Verified: judge r1 PASS 6/6 (real-Chromium holdout), guard removal fails AC#2 test, security clean, CI green. Assumptions A-1..A-5 to review (esp. A-3 reload path, A-4 race can lose schedule/slot writes for one card). Risks: Reload with no waiting worker lands on the existing 'won't be saved' notice; lesson/settings/tick writes covered only by the blocking notice. Deviation: useSyncExternalStore instead of an effect (lint rule).
<!-- SECTION:FINAL_SUMMARY:END -->
