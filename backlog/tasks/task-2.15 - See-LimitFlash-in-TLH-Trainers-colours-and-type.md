---
id: TASK-2.15
title: See LimitFlash in TLH Trainer's colours and type
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:30:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-3
  - doc-89
parent_task_id: TASK-2
priority: medium
type: feature
ordinal: 40000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want LimitFlash to look like its sibling TLH Trainer, so that the two trainers feel like one family and I read them the same way.

REQ-050.1: colours and type follow TLH Trainer's palette and font stack. TLH values (limitholdem/src/ui/styles.css :root and src/ui/theme.ts): background #0e0f12, text #f2f3f5, muted text #a7aeb8, surface #1a1d22, border #343a43, felt #2F6B4F, rail #24543E, font-family system-ui, sans-serif. Palette tokens live in one CSS file.

## Requirements covered
- REQ-049 (Should): Privacy — The app shall make no network request other than loading and updating its own files from its own origin.
- REQ-050 (Should): Look and feel — The app shall use TLH Trainer's visual style and a sibling logo.

Covers: REQ-049, REQ-050

## Notes
Palette source: limitholdem/src/ui/styles.css (:root) and src/ui/theme.ts BRAND.

Plan key: E02-S15 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the palette token file, When a unit test compares it with TLH Trainer's values, Then background is #0e0f12, text #f2f3f5, muted text #a7aeb8, surface #1a1d22, border #343a43, felt #2F6B4F and rail #24543E [REQ-050.1]
- [x] #2 Given Home, When its computed styles are read, Then the page background is #0e0f12, the text colour is #f2f3f5 and the font family is system-ui, sans-serif [REQ-050.1]
- [x] #3 Given Home, When a visual snapshot is taken at 375 x 667 and 1280 x 800, Then it matches the approved baseline snapshot [REQ-050.1]
- [x] #4 Given the production build, When it is scanned, Then it loads no web font file and no font from another origin [REQ-050.1, REQ-049.1]
- [x] #5 Given the grade badge colours added by TASK-6.2 (Correct #2f6fe0, Acceptable #9a5b00, Wrong #a3151c in src/ui/app.css), When the palette tokens are introduced, Then the badges take their colours from the token file and still pass WCAG AA contrast with white text
- [x] #6 Given the chart action tokens added by TASK-8.1 (--action-raise #b42318, --action-call #1d6b3a, --action-fold #dfe2e6 in src/ui/app.css, with their cell text colours), When the TLH palette is applied, Then each cell's letter keeps at least 4.5:1 contrast on its action colour and the three action colours stay distinct from each other and from the page background [REQ-046.1]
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
1. One :root token block at top of app.css (TLH palette + existing grade/action/tier tokens); every colour via var()
2. Dark restyle per Q-2 (controls, links, boxes, chart gaps, table diagram felt/rail, seats) and DeckChart per Q-3
3. Token unit test, smoke computed-style test, font scan, Home file snapshot (Q-1), locked re-pins; gates

Full spec: doit/TASK-2.15/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-6.2 follow-up (grade colours live in app.css until tokens exist).

AC#6 added from TASK-8.1 follow-up (chart action tokens under the dark palette).

Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-2.15/qa.md. AC#3 snapshot visual approval pending the user.

Build: one :root token block in app.css (TLH palette), every colour via var(), dark controls/links/boxes per Q-2, DeckChart per Q-3, palette acceptance test, Home file snapshot (approval pending), smoke computed-style test, font scan, README; gate PASS (~519 lines vs 420, warning). Deviation: .chart-picker select gets height:44px because WebKit ignores min-height on styled selects (sweep touch-target check).

Follow-ups: TASK-2.17 (unselected radio contrast, from J-1-01). TASK-1.18 created for the pre-existing Tooling timeout (not caused by this story). AC#3 baseline user visual approval pending (previews in doit/TASK-2.15/judge/).

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Dark TLH palette and system-ui font on every screen, with all colours as tokens in one :root in src/ui/app.css; no font loaded. Verified: npm test 779 pass, full e2e 488 pass, judge 10/10, axe 0 violations in Chromium and WebKit, branch CI 47922099280 green. Review assumptions A-1..A-7 and the Chart select 44px deviation (WebKit ignores min-height). Pending: your visual approval of the Home snapshot (previews in doit/TASK-2.15/judge/). Follow-up: TASK-2.17 (unselected deck-size radios weak contrast in Chromium).
<!-- SECTION:FINAL_SUMMARY:END -->
