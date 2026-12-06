---
id: TASK-1.5
title: Provide one seeded random source for every random choice
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T07:28:00Z'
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
  - doc-9
parent_task_id: TASK-1
priority: high
type: task
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want every random choice (suits, spots, hands, prior actions, deck mix) to come from one seeded source, so that cards and decks I get are reproducible in tests, so dealing bugs are caught before they reach me.

Every random choice in the app (suits on a Basic card, Advanced spot and hand draws, prior actions, deck composition) goes through one seeded random source so tests are deterministic. A lint rule forbids Math.random and crypto.getRandomValues anywhere except that module. The app seeds it from the clock; tests use fixed seeds. Needed in M1 by E04-S01 (random suits on a Basic card). Enabler: unblocks E04-S01 (Basic card suits, M1), E01-S05 (Advanced draws) and E07-S02 (deck composition).

## Requirements covered
- REQ-048 (Should): Testable pure logic — The app shall keep chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery and rank in pure modules with no DOM or storage imports.

Covers: REQ-048

## Notes
A small PRNG such as mulberry32 is enough. Lint via ESLint no-restricted-properties with an override for the random module.

Plan key: E01-S12 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the same seed twice, When 100 values are drawn each time, Then both sequences are identical, and a different seed gives a different sequence [REQ-048.3]
- [x] #2 Given a fixed seed, When an item is picked from a list of 169 hand classes 10,000 times, Then every pick is a member of the list and every one of the 169 items is picked at least once [REQ-048.3]
- [x] #3 Given any app module other than the seeded random source that calls Math.random or crypto.getRandomValues, When lint runs, Then lint fails [REQ-048.3]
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
1. src/core/random/random.ts: port TLH xoshiro128** + SplitMix32, exact int(n), pick; createRandom(seed), isSeed, clockSeed
2. Pinned first values for seeds 0/1/max; quick distribution check in normal suite
3. ESLint no-restricted-properties for Math.random/getRandomValues outside the random module; sandbox tooling test
4. README note

Full spec: doit/TASK-1.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: src/core/random (xoshiro128** port, exact int(n), pick, clockSeed), lint rule seeded-random-only (Math.random/getRandomValues) except random.ts, sandbox tooling test, README Randomness; gate PASS. DoD#4/#5/#6/#8 met trivially: no new screen, control or origin.

Step 6a: rejection-path pin added as an AC on TASK-1.6 (first Advanced caller of the random source). Wiring owned by E04-S01/TASK-1.6. NIT not tracked.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the app's only random source, src/core/random/random.ts (seeded xoshiro128**, exactly uniform int(n), pick, clockSeed), and an ESLint rule that fails Math.random and getRandomValues outside that file, so dealing tests can use fixed seeds (REQ-048.3). Verified: npm test 50 passed, tooling 18 passed, e2e 24 passed, lint/typecheck clean, random.ts 100% coverage; judge round 1 PASS, review round 1 no blocking findings. Review: Q-1..Q-3 and assumptions A-1..A-7 were auto-accepted in autopilot, not confirmed by the user. Risks: no test pins int(n) outputs, so removing the rejection loop would pass; the source is not wired to any caller yet (E04-S01, TASK-1.6).
<!-- SECTION:FINAL_SUMMARY:END -->
