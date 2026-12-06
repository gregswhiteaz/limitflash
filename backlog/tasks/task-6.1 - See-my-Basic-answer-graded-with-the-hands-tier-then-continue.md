---
id: TASK-6.1
title: See my Basic answer graded with the hand's tier, then continue
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T09:12:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-4.1
  - TASK-1.4
  - TASK-2.1
  - TASK-2.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see how my tier pick was graded against the hand's chart tier, so that I learn the right tier at the moment I get it wrong.

Walking-skeleton feedback for a Basic card dealt by E04-S01 and graded by E01-S04. After the pick the feedback replaces the answer buttons and shows the grade as text (Correct, Acceptable or Wrong; "Major" next to a Major Wrong), the learner's picked tier and the hand's tier (the chart answer for a Basic card). For a boundary hand Basic feedback shows only these two tiers; no "also OK" tier is shown (REQ-021.7). The next card appears only when the learner continues: a Continue control, a tap anywhere on the feedback, or Enter or Space on a keyboard. It never advances on its own. Colour, icon, reason, tier grid and motion come in later E06 stories.

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.

Covers: REQ-021

## Notes
Build one feedback component that takes the shared grade object {grade, major} from E01-S04/E01-S08 so the Advanced feedback (E06-S02) reuses it. Ignore the key press that submitted the answer so it does not also continue.

Plan key: E06-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given a Basic card for AA (tier Premium), When the learner picks Premium, Then the feedback shows the grade text "Correct", the picked tier Premium and the hand's tier Premium [REQ-021.1, REQ-021.2]
- [ ] #2 Given a Basic card for AA (tier Premium), When the learner picks Strong, Then the feedback shows "Wrong" without "Major", the picked tier Strong and the hand's tier Premium; and in a second run picking Playable, Then it shows "Wrong" with "Major" next to it [REQ-021.1, REQ-021.2]
- [ ] #3 Given a Basic card for JJ (Premium, boundary hand), When the learner picks Strong, Then the feedback shows "Acceptable", the picked tier Strong and the hand's tier Premium, and no other tier and no "also OK" text appears [REQ-021.1, REQ-021.2, REQ-021.7]
- [ ] #4 Given the feedback is shown, When 10 seconds pass with no input, Then the same feedback is still shown and no new card has been dealt [REQ-021.6]
- [ ] #5 Given the feedback is shown, When the learner activates Continue, Then a new Basic card with five unanswered tier answers is shown [REQ-021.6]
- [ ] #6 Given the feedback is shown, When the learner taps anywhere on the feedback area outside Continue, Then a new Basic card is shown [REQ-021.6]
- [ ] #7 Given the feedback is shown, When the learner presses Enter, or in a second run presses Space, Then a new Basic card is shown exactly once (one key press deals one card) [REQ-021.6]
- [ ] #8 Given the deployed preview build (e2e smoke), When the learner opens Home, picks Basic drill, answers the dealt card and activates Continue, Then graded feedback with the hand's tier was shown and a new Basic card with five unanswered tier answers is dealt [REQ-021.1, REQ-021.6]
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
1. Reusable Feedback component (grade line, Your pick / Hand's tier lines, Continue)
2. BasicDrill: show Feedback after a pick; Continue, tap or Enter/Space deals exactly one new card from the same stream
3. Component tests with fake timers (no auto-advance); key-repeat guard
4. Re-pin BasicDrill test, the base-path journey and the sweep's graded state (unlocked under owners)

Full spec: doit/TASK-6.1/spec.md
<!-- SECTION:PLAN:END -->
