---
id: TASK-4.1
title: Deal one Basic card with five tier answers
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T08:52:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.4
  - TASK-1.5
  - TASK-2.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-4
priority: high
type: feature
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to name the tier of a Basic card dealt as two concrete hole cards, so that I practise recognising a hand's strength the way it looks at the table.

Walking-skeleton slice of the Basic drill screen (E02's Home links to it; E06 shows the feedback after the pick). A Basic card is one hand class shown as a concrete deal: two cards of the class's ranks with suits chosen at random through E01-S12's seeded random source. Suit rule: suited hands (AKs) share one suit; offsuit hands (AKo) and pairs (77) use two different suits. The five answers are Premium, Strong, Playable, Speculative, Trash in that order. No seat, table or prior action is shown on a Basic card. The pick is graded by E01-S04 against the hand's chart-derived tier (E01-S03). In M1 the card may show plain rank+suit text; the code-drawn card art comes in E04-S03.

## Requirements covered
- REQ-007 (Must): Grading a Basic answer — When the user picks a tier on a Basic card, the app shall grade it against the hand's tier.
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-015 (Must): Basic card — While a Basic deck is running, the app shall show each card as two hole cards and five tier answers.
- REQ-048 (Should): Testable pure logic — The app shall keep chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery and rank in pure modules with no DOM or storage imports.

Covers: REQ-007, REQ-010, REQ-015, REQ-048

## Notes
Write the deal as a pure function that takes E01-S12's seeded random source. Hand-class helpers: limitholdem/src/advice/hand-class.ts. Card model: limitholdem/src/engine/cards.ts.

Plan key: E04-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given the Basic drill screen is opened, When a card is dealt, Then exactly two hole cards are shown whose ranks match the card's hand class (for example a Q and a J for QJo) [REQ-015.1]
- [ ] #2 Given the dealt hand class is suited (for example AKs), When the card is shown, Then both hole cards have the same suit [REQ-015.1]
- [ ] #3 Given the dealt hand class is offsuit (for example AKo) or a pair (for example 77), When the card is shown, Then the two hole cards have different suits [REQ-015.1]
- [ ] #4 Given a Basic card is shown, When the learner reads the answers, Then there are exactly five, in the order Premium, Strong, Playable, Speculative, Trash [REQ-015.2]
- [ ] #5 Given the same seed twice, When one Basic card is dealt for the same hand class each time, Then both deals have identical suits, and the deal module makes no direct call to Math.random or crypto [REQ-048.3]
- [ ] #6 Given a Basic card is shown, When the screen is inspected, Then no seat name, seat group, table diagram or prior action appears [REQ-015.3]
- [ ] #7 Given a dealt AA card (tier Premium), When the learner picks Strong, Then the answer is graded Wrong and not Major against the Premium tier [REQ-007.3]
- [ ] #8 Given the app's route table, When Home opens, Then Basic drill is registered as a Home entry at its REQ-010.1 position (in M1 it is the only registered activity), activating it opens the Basic drill screen with a dealt card, and the screen's back control returns to Home [REQ-010.1]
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
1. Pure card model (src/core/cards) + seeded basic deal (src/core/basic)
2. BasicDrill screen: two cards, five tier buttons, grade line; route /basic order 2
3. Remove TASK-2.2 stub; re-pin base-path journey to the real Basic drill
4. Register Basic states in the layout sweep; re-pin smoke/App tests
5. Sandbox copies src/core; coverage probe counts src/ui + src/core

Full spec: doit/TASK-4.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: pure card model + seeded Basic deal in src/core; BasicDrill screen (two cards, five tier buttons, grade line) at /basic; TASK-2.2 stub removed and base-path journey re-pinned to the real entry; Basic states in the layout sweep; sandbox copies src/core. Gate PASS (650 lines, 22 files). Branch CI 47629963218 and Tooling 47629963207 green on e528693. Builder also deleted the stale dist-e2e-stub/ output folder (untracked build output).
<!-- SECTION:NOTES:END -->
