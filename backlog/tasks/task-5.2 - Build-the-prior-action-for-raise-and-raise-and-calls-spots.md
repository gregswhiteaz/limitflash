---
id: TASK-5.2
title: Drill raise and raise-and-calls spots with a realistic story before my seat
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T22:32:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-5.9
  - TASK-5.1
  - TASK-1.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a realistic story of a single raise before my seat, so that I practise facing a raise exactly as the chart spot describes.

raise: exactly one seat before the learner raises; no seat between the raiser and the learner calls; no seat re-raises; seats before the raiser fold or limp. raise-and-calls: exactly one raise, then 1 to 2 seats call before the learner. Drillable raise spots: UTG+1 to BTN; drillable raise-and-calls spots: MP to BTN (47 drillable spots; UTG and UTG+1 raise-and-calls are excluded, so the generator never receives them). Each family is added to the Advanced drill screen built in TASK-5.8/S09, so the learner sees these cards rendered as soon as this story is done (the level-aware dealer TASK-5.7 decides when they are dealt in normal play).

## Requirements covered
- REQ-016 (Must): Advanced card — While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.
- REQ-017 (Must): Concrete prior action per situation — When the app builds an Advanced card, the app shall generate a random prior action that matches the card's situation.

Covers: REQ-016, REQ-017

Plan key: E05-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given each drillable raise spot and a fixed seed, When 10,000 prior actions are generated, Then exactly one seat before the learner raises, no seat between the raiser and the learner calls, no seat re-raises, and every seat before the raiser folds or limps [REQ-017.3]
- [ ] #2 Given the UTG+1 raise spot, When a prior action is generated, Then UTG raises and no other seat has acted [REQ-017.3]
- [ ] #3 Given each drillable raise-and-calls spot (MP to BTN) and a fixed seed, When 10,000 prior actions are generated, Then exactly one seat raises, 1 to 2 seats after the raiser and before the learner call (exactly 1 for MP), no seat re-raises, and the other seats fold [REQ-017.4]
- [ ] #4 Given a fixed seed, When 10,000 prior actions are generated for each of the raise and raise-and-calls situations across their drillable spots, Then the classifier returns the card's situation for every one [REQ-017.9, REQ-017.3, REQ-017.4]
- [ ] #5 Given a fixed seed, When 50 raise and 50 raise-and-calls cards are generated and each is shown on the Advanced drill screen, Then the raiser's seat shows a raise marker, each caller a call marker, and the text names the raise then the calls and ends "You're on the <seat>." [REQ-017.3, REQ-017.4, REQ-016.4]
- [ ] #6 Given the Advanced drill screen with the learner in the CO, When the table diagram renders, Then the learner's seat box is placed at left 50% / top 90% and the BTN at left 25.6% / top 80.6% (rendered placement, not only seatSlot) [REQ-016.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #6 No new request to another origin is added [REQ-049.1]
- [ ] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. priorActionFor(spot, random?) gains raise and raise-and-calls story generators (raiser/callers/limpers drawn evenly per D-2/D-3); unopened unchanged
2. Acceptance tests: 10,000 stories per spot follow the clause shapes and classify back; every raiser/caller count occurs
3. Card view tests + one e2e journey (CO raise-and-calls fixture page) incl. rendered seat placement
4. README

Full spec: doit/TASK-5.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-5.8 follow-up (code review MINOR): no test checked TableDiagram's rendered seat positions; this story changes the table (raise/call markers), so it pins them.

Build: raise and raise-and-calls story generators in priorActionFor (D-2/D-3), acceptance/unit/card-view tests, one e2e journey incl. rendered seat placement, README; gate PASS
<!-- SECTION:NOTES:END -->
