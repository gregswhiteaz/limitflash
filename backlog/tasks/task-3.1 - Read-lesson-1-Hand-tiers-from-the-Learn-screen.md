---
id: TASK-3.1
title: Read lesson 1 Hand tiers from the Learn screen
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T15:09:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.9
  - TASK-1.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-28
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to read the Hand tiers lesson page by page from a Learn screen opened from Home, so that I understand what makes a hand Premium, Strong, Playable, Speculative or Trash before I drill it.

First vertical slice of lessons: the Learn screen, its Home entry and the lesson data format, with lesson 1 (Hand tiers) as the first content. Lessons are data, not hard-coded screens (REQ-013.1): each lesson has an id, its number and title, and 3 to 6 pages; each page holds at most 120 words of text and may embed chart examples. Each chart example is a structured reference, never free text: an Advanced example is (seat, situation, hand class, stated action); a tier example is (hand class, stated tier). The page text shows the example from the reference. An automated content test (REQ-013.2) resolves every structured example in every lesson against the bundled chart (E01-S02 cells, E01-S03 tiers) and fails when the stated action or tier differs; the fit criterion is that changing one referenced cell in a test chart makes the test fail. The same test enforces REQ-012.2 for every lesson in the data: 3 to 6 pages, each page at most 120 words, at least one chart example per lesson. Tier definitions come from E01-S03. The Learn screen lists the lessons present in the data in lesson-number order (lessons 2 to 7 are added by E03-S06..S08). Home gets its Learn entry through E02-S03's route table (Learn is first in REQ-010.1 order). Lesson prose is drafted by the builder and reviewed by the user.

## Requirements covered
- REQ-004 (Must): Tiers derived from the chart — The app shall assign each of the 169 hand classes exactly one tier computed from the chart by the rules in this requirement.
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.
- REQ-013 (Should): Lesson examples match the chart — The app shall state in lessons only chart actions and tiers that match the bundled chart.

Covers: REQ-004, REQ-010, REQ-012, REQ-013

## Notes
Suggested shape: lessons/*.ts or JSON with pages: Array<Array<TextRun | ExampleRef>>. Word count counts the rendered words of a page, examples included. Put the resolver in a pure module (REQ-048.1) so the content test is a plain unit test.

Plan key: E03-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Learn screen is registered in the route table, When Home opens, Then Learn is listed as the first entry, before Basic drill, and picking it opens the Learn screen, from which the learner can return to Home [REQ-010.1]
- [x] #2 Given the Learn screen, When it opens, Then it lists "1 Hand tiers" and picking it shows page 1 of the lesson with its page position (for example "1 / 4") and a way to move to the next and previous page [REQ-012.1, REQ-012.2]
- [x] #3 Given lesson 1's data, When it is inspected, Then every chart example on its pages is a structured reference (hand class and stated tier, or seat, situation, hand class and stated action) and the lesson text contains no chart action or tier typed as free text outside a reference [REQ-013.1]
- [x] #4 Given every lesson in the data, When the content test runs, Then each structured example resolves against the bundled chart and its stated action or tier matches the chart cell or tier [REQ-013.2]
- [x] #5 Given a test chart in which one cell referenced by a lesson example has a different action (and a test tier table in which one referenced hand has a different tier), When the content test runs against it, Then the test fails and names the lesson, page and reference [REQ-013.2]
- [x] #6 Given test lessons with 2 pages, 7 pages, a page of 121 words or no chart example, When the content test runs, Then each one fails; and a lesson with 3 pages, 6 pages, pages of exactly 120 words and one example passes [REQ-012.2]
- [x] #7 Given lesson 1 Hand tiers, When the content test runs, Then it has 3 to 6 pages, no page over 120 words and at least one chart example [REQ-012.2]
- [x] #8 Given lesson 1 Hand tiers, When its pages are read, Then they show all five tier definitions word for word: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere" [REQ-004.8]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 The user has reviewed and signed off lesson 1's text (sign-off recorded in the story notes or PR)
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure lesson module src/core/lesson/lesson.ts (types, rendering, word count, lessonProblems, freeTextProblems)
2. Lesson 1 data in src/core/lesson/lessons.ts (4 pages, structured tier/action/definition references)
3. Learn screen src/ui/Learn.tsx registered as Home's first entry (/learn)
4. Tests: content test over LESSONS, happy-dom screen tests, 4 layout-sweep states; locked-test updates per Q-3
5. README section

Full spec: doit/TASK-3.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: lesson module + lesson 1 data (4 pages, structured references), Learn screen as Home's first entry, content/screen tests, 4 sweep states, locked-test updates per Q-3; gate PASS (985 lines vs 900 budget, warn)

Lesson 1 full text for DoD#1 sign-off (src/core/lesson/lessons.ts at 6d0e691, as the learner sees it; page words 88/67/69/70):

### Page 1 / 4
Every starting hand belongs to one of five tiers. A tier tells you, in one word, how much the chart likes a hand.

Tiers come straight from the chart. Hands the chart opens from the first seat sit in the top two tiers, and hands it plays only from late seats or behind other players sit lower.

Learn the five tiers and you know the shape of the whole chart before you learn a single seat. The next pages give each tier its one-line definition and an example.

### Page 2 / 4
The top two tiers are the hands you are glad to play from any seat.

Premium: re-raises even an early raise.

For example, AKs is Premium. These hands put in more money even after an early player has already opened.

Strong: opens from under the gun.

For example, AQs is Strong. In the first seat, with nobody in yet, the chart says AQs at UTG, unopened: Raise.

### Page 3 / 4
The middle tiers need help from your seat or from the players already in.

Playable: opens from the middle seats.

For example, A9s is Playable. In a middle seat the chart opens it: A9s at HJ, unopened: Raise.

Speculative: plays only from late seats or behind limpers.

For example, 76s is Speculative. It wants a cheap look at the flop from a good seat: 76s at BTN, limpers: Call.

### Page 4 / 4
The bottom tier holds every hand left over.

Trash: folds everywhere.

For example, 72o is Trash. In the first seat the chart says 72o at UTG, unopened: Fold.

To sum up: the five tiers run from the top of the chart to the bottom, and hands the chart opens from earlier seats tend to sit in higher tiers. In the Basic drill you name the tier of a dealt hand.

Sign-off notes: the fixed REQ-004.8 strings "Trash: folds everywhere" (105 trash cells call at BB behind limpers) and "Playable: opens from the middle seats" (A9s, KTs, KQo first open at UTG+1, an Early seat; all 21 Playable hands do open from a middle seat) may not match the chart. Changes belong in REQ-004.8 and the tier definitions, not lesson data.

Follow-ups (Step 6a): created TASK-3.13 (spike: tier definitions vs chart). Task stays In Progress until the user signs off DoD#1 (lesson text above); merged to main in autopilot per Q-5.

DoD#1: user signed off lesson 1's text on 2026-12-06 (in chat). Tier definition wording vs chart remains open in spike TASK-3.13.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

TASK-6.2 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for additive changes only (two waits + one new feedback state).

TASK-6.3 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.5: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.6: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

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

TASK-8.1 (autopilot): locked test re-pinned to include the new Chart activity entry; no assertion dropped.

TASK-9.1 (autopilot): locked test re-pinned to include the new Progress activity entry; no assertion dropped.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

Locked test touched by TASK-2.15 (auto-accepted): palette tokens; colour checks re-pinned to tokens with token-value assertions, or a test appended; nothing dropped.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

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
Added Learn as Home's first entry, a Learn screen that lists lessons and pages through lesson 1 "Hand tiers" (4 pages) with Previous/Next, and a pure lesson module whose content check fails on chart/tier mismatches, page count outside 3-6, pages over 120 words, or no chart example. Verified: 193 unit tests, lint, typecheck, 116 e2e (4 new sweep states x 6 projects) pass; judge PASS on all 17 SPEC items and 8 ACs; CI green on 6d0e691; 3 review rounds (two MAJOR prose-vs-chart errors fixed). Assumptions to review: spec A-1..A-9 and auto-accepted Q-1 (user-visible text), Q-2, Q-3 (locked test edits), Q-4 (persisted id lesson-<number>), Q-5 (draft prose). Open: DoD#1 needs user sign-off of the lesson text (in the doc and task notes); REQ-004.8 'Trash: folds everywhere' is wrong vs the chart and 'Playable: opens from the middle seats' is arguable. Minor code nits not tracked.
<!-- SECTION:FINAL_SUMMARY:END -->
