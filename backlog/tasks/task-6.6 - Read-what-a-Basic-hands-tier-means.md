---
id: TASK-6.6
title: Read what a Basic hand's tier means
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-07T02:35:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.1
  - TASK-1.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 63000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a one-sentence reason in Basic feedback that explains the hand's tier, so that I connect each tier to where the hand is played.

Pure template: '<Tier>: <definition>.' with the REQ-004.8 definitions: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere". The tier is the hand's chart tier (not the learner's pick). At most 200 characters, no empty slot, for all 169 Basic cards.

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-022 (Must): Reason text — The app shall build each reason sentence from a template filled with the card's data.

Covers: REQ-021, REQ-022

## Notes
Share the tier-definition strings with E08-S04's legend.

Plan key: E06-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given a Basic card for a Strong hand, When the feedback is shown, Then the reason is "Strong: opens from under the gun." [REQ-022.2, REQ-021.3]
- [ ] #2 Given AA answered Trash, When the feedback is shown, Then the reason names the hand's tier, "Premium: re-raises even an early raise.", not the picked tier [REQ-022.2]
- [ ] #3 Given one hand of each tier, When reasons are built, Then Playable reads "Playable: opens from the middle seats.", Speculative "Speculative: plays only from late seats or behind limpers." and Trash "Trash: folds everywhere." [REQ-022.2]
- [ ] #4 Given all 169 hand classes, When every Basic reason is generated, Then each is one sentence of 1-200 characters with no empty slot or placeholder token [REQ-022.3, REQ-021.3]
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
1. basicReason(hand) in reason.ts from TIER_NAMES/TIER_DEFINITIONS ('<Tier>: <definition>.')
2. BasicDrill passes the reason to Feedback
3. Unit + acceptance tests (all 169 hands); re-pin TASK-6.1 JJ assertion (Q-1); one additive sweep state; README
4. Gates

Full spec: doit/TASK-6.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: basicReason in reason.ts; Basic feedback shows the tier reason; TASK-6.1 JJ assertion re-pinned (Q-1); additive sweep state; README; gate PASS (8 files vs budget 7 — spec section 5 lists all 8; budget figure was a miscount).
<!-- SECTION:NOTES:END -->
