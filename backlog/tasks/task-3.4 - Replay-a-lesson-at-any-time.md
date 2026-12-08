---
id: TASK-3.4
title: Replay a lesson at any time
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-53
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 41000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to replay any lesson from its first page through its practice cards, so that I can refresh a concept whenever I feel shaky on it.

Any lesson can be reopened and replayed at any time, completed or not (REQ-012.5). A replay starts at page 1 and ends with 5 fresh practice cards drawn from the lesson's scope with a new seed; those answers are graded, recorded with the lesson id and scheduled like any practice card (E03-S02). Replaying a completed lesson keeps its tick, whether or not the replay is finished.

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.

Covers: REQ-012, REQ-014

Plan key: E03-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given lesson 1 completed, When the learner opens it again from the Learn screen, Then it starts at page 1 and its pages and practice can be gone through again [REQ-012.5]
- [x] #2 Given lesson 1 completed, When the learner replays it and finishes its 5 practice cards, Then 5 new answer records with lesson 1's id are stored and lesson 1 keeps one tick [REQ-012.5, REQ-014.2]
- [x] #3 Given lesson 1 completed, When the learner replays it and leaves after page 2, Then lesson 1 still shows its tick [REQ-012.5, REQ-012.4]
- [x] #4 Given lesson 1 not completed and left on page 3, When the learner opens it again, Then it opens at page 1 [REQ-012.5]
- [x] #5 Given lesson 1 replayed twice, When each replay's practice cards are dealt, Then each replay takes a new seed from the seeded random source (the second replay's seed differs from the first's) and its 5 hand classes are exactly those the practice deal returns for that seed [REQ-012.5]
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
1. createSeedSource/nextAppSeed in random.ts (strictly increasing clock-based seeds)
2. Learn draws a new seed per Start practice (seeds hook; fixed seed hook kept)
3. Replay acceptance tests (pages from 1, records, tick kept, new seed per replay) + seed-source unit tests; README
4. Gates

Full spec: doit/TASK-3.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: createSeedSource/nextAppSeed (strictly increasing clock seeds), Learn draws one seed per Start practice, replay acceptance tests, README; gate PASS. Recorded deviation: createSeedSource default clock is () => Date.now() (not Date.now) so a frozen Date is honoured.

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
Replay already worked for page 1, records and tick; added a strictly-increasing app seed source (createSeedSource/nextAppSeed) drawn per Start practice in Learn, plus replay acceptance tests (AC#1-5) and a README note. Verified: judge r1 PASS, npm test/lint/typecheck green, coverage 99.7% lines. Review assumptions A-1..A-4 (seed source design, auto-accepted Q-1). Risks: none; 335 lines vs 300 budget (tests). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
