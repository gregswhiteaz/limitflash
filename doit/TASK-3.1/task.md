File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-3.1 - Read-lesson-1-Hand-tiers-from-the-Learn-screen.md

Task TASK-3.1 - Read lesson 1 Hand tiers from the Learn screen
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 28000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-3 - Learn the chart
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 5 total):
├─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
└─ TASK-2.9 - Choose any shipped activity from Home [completed]
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (2 direct, 15 total):
├─ TASK-3 - Learn the chart [To Do]
└─ TASK-3.2 - Practise 5 Basic cards at the end of lesson 1 [To Do]
   ├─ TASK-3 - Learn the chart [To Do] (shown above)
   ├─ TASK-3.3 - See a tick on a lesson once I finish its practice cards [To Do]
   │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
   │  ├─ TASK-3.4 - Replay a lesson at any time [To Do]
   │  │  └─ TASK-3 - Learn the chart [To Do] (shown above)
   │  ├─ TASK-3.5 - See Learn marked "Start here" until I have learned or answered any card [To Do]
   │  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
   │  │  ├─ TASK-3.9 - Open the Basic and Advanced drills without doing any lesson [To Do]
   │  │  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
   │  │  │  └─ TASK-3.10 - Open the Focus drill without doing any lesson [To Do]
   │  │  │     └─ TASK-3 - Learn the chart [To Do] (shown above)
   │  │  └─ TASK-9.12 - Reset my progress to a fresh start [To Do]
   │  │     └─ TASK-9 - Track mastery and rank [To Do]
   │  ├─ TASK-3.6 - Learn position and folded-to-you play in lessons 2 and 3 [To Do]
   │  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
   │  │  ├─ TASK-3.7 - Learn play behind limpers and facing a raise in lessons 4 and 5 [To Do]
   │  │  │  ├─ TASK-3 - Learn the chart [To Do] (shown above)
   │  │  │  ├─ TASK-3.8 - Learn re-raises and blind play in lessons 6 and 7 [To Do]
   │  │  │  │  └─ TASK-3 - Learn the chart [To Do] (shown above)
   │  │  │  └─ TASK-3.11 - Answer lesson practice cards without a countdown [To Do]
   │  │  │     └─ TASK-3 - Learn the chart [To Do] (shown above)
   │  │  └─ TASK-3.8 - Learn re-raises and blind play in lessons 6 and 7 [To Do] (shown above)
   │  ├─ TASK-9.6 - Use a deck, a lesson, the chart and Progress with no network [To Do]
   │  │  └─ TASK-9 - Track mastery and rank [To Do] (shown above)
   │  └─ TASK-9.12 - Reset my progress to a fresh start [To Do] (shown above)
   └─ TASK-3.12 - Keep lesson practice out of my accuracy, levels, mastery, rank and totals [To Do]
      └─ TASK-3 - Learn the chart [To Do] (shown above)

Description:
--------------------------------------------------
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

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the Learn screen is registered in the route table, When Home opens, Then Learn is listed as the first entry, before Basic drill, and picking it opens the Learn screen, from which the learner can return to Home [REQ-010.1]
- [ ] #2 Given the Learn screen, When it opens, Then it lists "1 Hand tiers" and picking it shows page 1 of the lesson with its page position (for example "1 / 4") and a way to move to the next and previous page [REQ-012.1, REQ-012.2]
- [ ] #3 Given lesson 1's data, When it is inspected, Then every chart example on its pages is a structured reference (hand class and stated tier, or seat, situation, hand class and stated action) and the lesson text contains no chart action or tier typed as free text outside a reference [REQ-013.1]
- [ ] #4 Given every lesson in the data, When the content test runs, Then each structured example resolves against the bundled chart and its stated action or tier matches the chart cell or tier [REQ-013.2]
- [ ] #5 Given a test chart in which one cell referenced by a lesson example has a different action (and a test tier table in which one referenced hand has a different tier), When the content test runs against it, Then the test fails and names the lesson, page and reference [REQ-013.2]
- [ ] #6 Given test lessons with 2 pages, 7 pages, a page of 121 words or no chart example, When the content test runs, Then each one fails; and a lesson with 3 pages, 6 pages, pages of exactly 120 words and one example passes [REQ-012.2]
- [ ] #7 Given lesson 1 Hand tiers, When the content test runs, Then it has 3 to 6 pages, no page over 120 words and at least one chart example [REQ-012.2]
- [ ] #8 Given lesson 1 Hand tiers, When its pages are read, Then they show all five tier definitions word for word: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere" [REQ-004.8]

Definition of Done:
--------------------------------------------------
- [ ] #1 The user has reviewed and signed off lesson 1's text (sign-off recorded in the story notes or PR)
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

