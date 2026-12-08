---
id: TASK-7.16
title: Keep the answer timer fixed for the whole deck
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:30:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.4
  - TASK-7.13
  - TASK-7.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-3
  - doc-116
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 96000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the answer timer kept fixed from the start of each deck, so that changing the timer never alters a deck I am already playing.

The answer timer (E10-S02/S03: Off, 3 s, 5 s or 10 s) is read when a deck starts and kept for that deck, like the deck size (E07-S11); a change applies from the next deck. A card that times out counts as answered Wrong (REQ-008, E10-S03) and gets a retry card like any Wrong answer (REQ-023.4, E07-S06). Priority High because AC2 confirms the Must clause REQ-023.4 for time-outs.

## Requirements covered
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-033 (Should): Settings — When the user changes a setting, the app shall save it at once and apply it from the next deck.

Covers: REQ-023, REQ-033

Plan key: E07-S15 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the timer is Off when a deck starts, When the learner sets the timer to 3 s during the deck, Then the rest of that deck shows no countdown and the next deck's cards count down from 3 [REQ-033.2]
- [x] #2 Given a Basic deck with a 3 s timer, When card 2 times out, Then it counts as answered Wrong and its retry appears as card 6 [REQ-023.4]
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
1. deck-record: optional UnfinishedDeck.timer, written for new slots
2. resume.ts: parse/validate optional timer; resumableOf carries it
3. deck-run: timer = resume?.timer ?? setting; pass on save
4. jsdom acceptance (AC#1 resume, AC#2 retry card 6) + slot unit test; README

Full spec: doit/TASK-7.16/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended; persisted-format change, optional slot field, no version bump), see doit/TASK-7.16/qa.md.

Build: optional slot timer (written on new slots, validated on read, absent = current setting); deck-run uses resume?.timer ?? setting; jsdom acceptance for AC#1 (incl. resume/relaunch) and AC#2 (retry card 6); slot unit test; README. Gate PASS.

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
A deck now keeps the answer timer it started with, also when resumed. The unfinished-deck slot gets an optional `timer` field (written on every new slot, validated on read); an old slot without it resumes with the current setting. AC#2 (time-out retry as card 6) already worked and now has a test. Verified: judge r1 PASS incl. real-browser holdout; review 1 MINOR; security clean; branch CI green. Review: Q-1 persisted-format change (no version bump or migration; on rollback an older app skips resuming a new slot); A-1 only Basic tested end to end; A-2 timer is a new optional last parameter. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
