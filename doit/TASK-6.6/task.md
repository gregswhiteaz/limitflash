File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-6.6 - Read-what-a-Basic-hands-tier-means.md

Task TASK-6.6 - Read what a Basic hand's tier means
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 63000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-6 - Learn from each answer
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (2 direct, 9 total):
├─ TASK-1.3 - Compute every hand's tier from the chart [completed]
│  └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
│     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
└─ TASK-6.1 - See my Basic answer graded with the hand's tier, then continue [completed]
   ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed] (shown above)
   ├─ TASK-2.1 - Open Home and start a Basic drill [completed]
   │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   ├─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   │  ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   │  └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)
   └─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
      ├─ TASK-1.4 - Grade a Basic tier answer [completed] (shown above)
      ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
      │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
      └─ TASK-2.1 - Open Home and start a Basic drill [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-6 - Learn from each answer [To Do]

Description:
--------------------------------------------------
As a learner, I want a one-sentence reason in Basic feedback that explains the hand's tier, so that I connect each tier to where the hand is played.

Pure template: '<Tier>: <definition>.' with the REQ-004.8 definitions: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere". The tier is the hand's chart tier (not the learner's pick). At most 200 characters, no empty slot, for all 169 Basic cards.

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-022 (Must): Reason text — The app shall build each reason sentence from a template filled with the card's data.

Covers: REQ-021, REQ-022

## Notes
Share the tier-definition strings with E08-S04's legend.

Plan key: E06-S05 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a Basic card for a Strong hand, When the feedback is shown, Then the reason is "Strong: opens from under the gun." [REQ-022.2, REQ-021.3]
- [ ] #2 Given AA answered Trash, When the feedback is shown, Then the reason names the hand's tier, "Premium: re-raises even an early raise.", not the picked tier [REQ-022.2]
- [ ] #3 Given one hand of each tier, When reasons are built, Then Playable reads "Playable: opens from the middle seats.", Speculative "Speculative: plays only from late seats or behind limpers." and Trash "Trash: folds everywhere." [REQ-022.2]
- [ ] #4 Given all 169 hand classes, When every Basic reason is generated, Then each is one sentence of 1-200 characters with no empty slot or placeholder token [REQ-022.3, REQ-021.3]

Definition of Done:
--------------------------------------------------
- [ ] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #6 No new request to another origin is added [REQ-049.1]
- [ ] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

