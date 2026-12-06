File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-4.3 - Show-code-drawn-hole-cards-that-fit-a-phone-screen.md

Task TASK-4.3 - Show code-drawn hole cards that fit a phone screen
==================================================

Status: ○ To Do
Priority: High
Type: feature
Ordinal: 23000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 06:02 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-4 - Drill Basic: name the tier
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 7 total):
└─ TASK-4.1 - Deal one Basic card with five tier answers [completed]
   ├─ TASK-1.4 - Grade a Basic tier answer [completed]
   │  └─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │     └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │        └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   ├─ TASK-1.5 - Provide one seeded random source for every random choice [completed]
   │  └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-4 - Drill Basic: name the tier [To Do]

Description:
--------------------------------------------------
As a learner, I want the Basic card's hole cards drawn like TLH Trainer's cards with big corner indices, so that I read the hand at a glance on my iPhone or Mac, just like at the table.

Playing cards are drawn in code (SVG/CSS, no image files) with big corner indices (rank glyph and suit symbol), in TLH Trainer's style. The whole drill card (hole cards, five answers, progress area) fits a 375 x 667 viewport without vertical scrolling. Each drawn card has a text label (for example 'Ace of spades') so it is not conveyed by graphics alone.

## Requirements covered
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.
- REQ-050 (Should): Look and feel — The app shall use TLH Trainer's visual style and a sibling logo.

Covers: REQ-047, REQ-050

## Notes
Port limitholdem/src/ui/cards/PlayingCard.tsx and card-art.ts (SVG 60 x 84 viewBox, rank glyphs, suit symbols, aria-label via cardLabel). E05's Advanced card reuses the same component.

Plan key: E04-S03 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a dealt Basic card As Kh, When it is shown, Then each hole card is drawn in code with no image file request, showing a big corner index with its rank and suit symbol [REQ-050.2]
- [ ] #2 Given the hole cards As Kh, When the visual snapshot test runs, Then the rendered cards match the approved snapshot in TLH Trainer's card style [REQ-050.2]
- [ ] #3 Given a Basic card is shown at 375 x 667 in Chromium and WebKit, When the page is measured, Then the hole cards and all five tier answers are visible and the page does not scroll vertically [REQ-047.3]
- [ ] #4 Given a dealt Basic card registered as a state in the shared layout sweep, When the sweep measures it at 390 x 844 and 1280 x 800, Then the drill card is fully visible without vertical scrolling [REQ-047.3]

Definition of Done:
--------------------------------------------------
- [ ] #1 Each drawn hole card has an accessible name read by a screen reader (As announced as "Ace of spades")
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

