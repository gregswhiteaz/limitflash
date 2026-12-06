---
id: TASK-4.3
title: Show code-drawn hole cards that fit a phone screen
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T20:48:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-4.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-4
priority: high
type: feature
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the Basic card's hole cards drawn like TLH Trainer's cards with big corner indices, so that I read the hand at a glance on my iPhone or Mac, just like at the table.

Playing cards are drawn in code (SVG/CSS, no image files) with big corner indices (rank glyph and suit symbol), in TLH Trainer's style. The whole drill card (hole cards, five answers, progress area) fits a 375 x 667 viewport without vertical scrolling. Each drawn card has a text label (for example 'Ace of spades') so it is not conveyed by graphics alone.

## Requirements covered
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.
- REQ-050 (Should): Look and feel — The app shall use TLH Trainer's visual style and a sibling logo.

Covers: REQ-047, REQ-050

## Notes
Port limitholdem/src/ui/cards/PlayingCard.tsx and card-art.ts (SVG 60 x 84 viewBox, rank glyphs, suit symbols, aria-label via cardLabel). E05's Advanced card reuses the same component.

Plan key: E04-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given a dealt Basic card As Kh, When it is shown, Then each hole card is drawn in code with no image file request, showing a big corner index with its rank and suit symbol [REQ-050.2]
- [ ] #2 Given the hole cards As Kh, When the visual snapshot test runs, Then the rendered cards match the approved snapshot in TLH Trainer's card style [REQ-050.2]
- [ ] #3 Given a Basic card is shown at 375 x 667 in Chromium and WebKit, When the page is measured, Then the hole cards and all five tier answers are visible and the page does not scroll vertically [REQ-047.3]
- [ ] #4 Given a dealt Basic card registered as a state in the shared layout sweep, When the sweep measures it at 390 x 844 and 1280 x 800, Then the drill card is fully visible without vertical scrolling [REQ-047.3]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 Each drawn hole card has an accessible name read by a screen reader (As announced as "Ace of spades")
- [ ] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #7 No new request to another origin is added [REQ-049.1]
- [ ] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Port TLH card art (src/ui/cards/card-art.ts) and a PlayingCard component (span wrapper with data-card/role=img/aria-label, aria-hidden SVG, hidden text fallback)
2. Use it for the Basic drill hole cards at 90x126 CSS px; CSS update
3. Unit tests + Vitest SVG file snapshot of As Kh
4. One e2e journey (fixed clock deals As Kh; no image requests); extend expectDrillCardFits to the project viewport
5. README

Full spec: doit/TASK-4.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Builder BLOCKED (locked BasicDrill.test.tsx:125 forbids svg; spec draws SVG cards). Resolved as Q-3 (auto-accepted): one assertion replaced by two (no img/canvas; every svg inside a [data-card] card). Recorded deviation from SPEC-07.

Build: TLH card art + PlayingCard (SVG, 90x126), Basic drill uses it, SVG file snapshot of As Kh, one e2e journey, expectDrillCardFits at project viewport, README; BasicDrill.test.tsx:125 edited per Q-3; gate PASS
<!-- SECTION:NOTES:END -->
