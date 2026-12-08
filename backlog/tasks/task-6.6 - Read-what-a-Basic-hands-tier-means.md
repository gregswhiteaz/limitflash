---
id: TASK-6.6
title: Read what a Basic hand's tier means
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T15:09:00Z'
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
  - doc-45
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
- [x] #1 Given a Basic card for a Strong hand, When the feedback is shown, Then the reason is "Strong: opens from under the gun." [REQ-022.2, REQ-021.3]
- [x] #2 Given AA answered Trash, When the feedback is shown, Then the reason names the hand's tier, "Premium: re-raises even an early raise.", not the picked tier [REQ-022.2]
- [x] #3 Given one hand of each tier, When reasons are built, Then Playable reads "Playable: opens from the middle seats.", Speculative "Speculative: plays only from late seats or behind limpers." and Trash "Trash: folds everywhere." [REQ-022.2]
- [x] #4 Given all 169 hand classes, When every Basic reason is generated, Then each is one sentence of 1-200 characters with no empty slot or placeholder token [REQ-022.3, REQ-021.3]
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
1. basicReason(hand) in reason.ts from TIER_NAMES/TIER_DEFINITIONS ('<Tier>: <definition>.')
2. BasicDrill passes the reason to Feedback
3. Unit + acceptance tests (all 169 hands); re-pin TASK-6.1 JJ assertion (Q-1); one additive sweep state; README
4. Gates

Full spec: doit/TASK-6.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: basicReason in reason.ts; Basic feedback shows the tier reason; TASK-6.1 JJ assertion re-pinned (Q-1); additive sweep state; README; gate PASS (8 files vs budget 7 — spec section 5 lists all 8; budget figure was a miscount).

TASK-3.2: e2e/layout-sweep.spec.ts unlocked for additive lesson-practice states.

TASK-3.3: e2e/layout-sweep.spec.ts unlocked for one additive state.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

TASK-6.7 re-pinned BasicDrill.feedback.test.tsx 'JJ picked Strong…': tier words counted with the feedback tier grid table removed (grid adds 169 tier names). No assertion dropped.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).

TASK-3.14: re-pin the Trash definition to 'folds outside the big blind' (user decision TASK-3.13 Q-1); string swap only, assertion count unchanged (user-approved in TASK-3.13).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every answered Basic card now shows one reason sentence, '<Tier>: <definition>.', for the hand's chart tier (not the pick). It comes from basicReason(hand) in src/core/reason/reason.ts, which reuses TIER_NAMES/TIER_DEFINITIONS and the shared Feedback reason prop. Verified: npm test 333 pass, e2e 176 pass, tooling 32 pass; judge r1 PASS; code review clean. Assumptions to review: A-1..A-6, including A-6, a one-line re-pin of TASK-6.1's locked JJ tier-word expectation (Q-1, auto-accepted). Risk: spike TASK-3.13 (definition wording vs chart, e.g. 'Trash: folds everywhere' vs BB limper calls) is still open, and these words now show on every Basic answer; the fix is one edit in tier.ts.
<!-- SECTION:FINAL_SUMMARY:END -->
