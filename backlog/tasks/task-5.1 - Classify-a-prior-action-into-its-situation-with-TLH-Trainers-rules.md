---
id: TASK-5.1
title: Classify a prior action into its situation with TLH Trainer's rules
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies: []
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-31
parent_task_id: TASK-5
priority: high
type: task
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want every Advanced card's table action to match the situation its chart spot names, so that the chart answer I'm graded on fits what I see.

Named enabler (kept as a separate story so the parity fixture is built and reviewed once): every Advanced card a learner sees is guaranteed to show the situation its chart spot names, so the graded answer is the chart's answer for exactly what is on screen. It is a dependency of the first Advanced drill slice (TASK-5.8) and of every prior-action story (TASK-5.2, TASK-5.3, TASK-5.4, TASK-5.5), each of which checks its generated cards against it. Pure classifier with the same rules as TLH Trainer's situationOf (limitholdem/src/advice/preflop.ts) for a 9-seat full-ring table. Input: the preflop actions before the learner acts, in acting order (blind posts excluded), and the learner's seat. Rules: no raise -> limpers if any other seat called (a limp, or the SB completing), else unopened. More than one raise -> re-raise if one of the raises is the learner's, else re-raise-not-mine. Exactly one raise and the learner is SB or BB -> blind-defence-early when the raiser is UTG, UTG+1, MP or LJ, else blind-defence (raiser HJ, CO, BTN or SB). Exactly one raise and the learner is UTG..BTN -> raise-and-calls when any call follows the raise, else raise. Every generator in this epic is checked against this classifier (REQ-017.9).

## Requirements covered
- REQ-017 (Must): Concrete prior action per situation — When the app builds an Advanced card, the app shall generate a random prior action that matches the card's situation.

Covers: REQ-017

## Notes
TLH situationOf also drops bets voided by short all-ins (voidedBets); LimitFlash has no stacks, so every raise counts. Generate the parity fixture once by running TLH's situationOf on equivalent PlayerViews and commit it. Lives in the pure-module folder.

Plan key: E05-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given every seat before the CO folded, When the prior action is classified for the CO, Then it is unopened; and given MP limped and the rest folded, Then it is limpers [REQ-017.9]
- [x] #2 Given the learner is BB, UTG to BTN folded and the SB completed, When the prior action is classified, Then it is limpers [REQ-017.9]
- [x] #3 Given UTG raised and the rest folded to the CO, When classified for the CO, Then it is raise; and given UTG raised and MP called, Then it is raise-and-calls; and given UTG limped, MP raised and the rest folded, Then it is raise [REQ-017.9]
- [x] #4 Given the learner on the HJ raised and the BTN re-raised, When classified for the HJ, Then it is re-raise; and given UTG raised and MP re-raised before the HJ acted, Then it is re-raise-not-mine [REQ-017.9]
- [x] #5 Given the learner is SB or BB facing a single raise, When classified, Then a raise from UTG, UTG+1, MP or LJ gives blind-defence-early and a raise from HJ, CO, BTN or (for BB) SB gives blind-defence [REQ-017.9]
- [x] #6 Given a fixture table of prior actions covering all 8 situations, each with the situation TLH Trainer's situationOf returns for it at 9 seats, When each row is classified, Then every result equals the fixture's situation [REQ-017.9]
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
1. Pure module src/core/prior-action/prior-action.ts: classifyPriorAction(actions, learner) mirroring TLH situationOf exactly
2. 66-row parity fixture situation-parity.tsv labelled by TLH's own engine
3. Acceptance + rule unit tests
4. README paragraph

Full spec: doit/TASK-5.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: classifyPriorAction pure module mirroring TLH situationOf, 66-row TLH-labelled parity fixture (byte-identical), acceptance + rule tests, README; gate PASS (260 lines)

Follow-ups (Step 6a): none (clause-shape enforcement already in TASK-5.2..5.5 ACs).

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
Added classifyPriorAction(actions, learner) in src/core/prior-action/, a pure classifier using TLH Trainer's situationOf rules at 9 seats, plus a 66-row TLH-labelled parity fixture (all 8 situations, all 47 drillable spots). Generators in TASK-5.2 to 5.5 and 5.8 will check cards against it. Verified: lint, typecheck, npm test (50 files, 212 tests) green; branch CI green; judge round 1 PASS on 13/13 items and found no difference from TLH over 7,817,130 legal decision points; review had one NIT. Assumptions A-1 to A-7 to review (API shape, no amounts, no validation, no check type, fixture format and size, README paragraph). Risks: the classifier answers for sequences REQ-017 forbids, which the generator stories enforce; the fixture generator is not committed, so relabel from the spec's script if TLH changes situationOf.
<!-- SECTION:FINAL_SUMMARY:END -->
