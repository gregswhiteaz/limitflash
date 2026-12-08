---
id: TASK-2.17
title: See the unselected deck-size choices clearly on the dark theme
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07T21:46:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.15
documentation:
  - doc-91
parent_task_id: TASK-2
priority: medium
ordinal: 116000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From TASK-2.15 judge finding J-1-01: in Chromium the unselected deck-size radios on Settings render as dark grey discs with almost no outline on the #0e0f12 page after the dark theme. Labels and the blue selected state keep them usable and axe passes, but WCAG 1.4.11 asks UI component boundaries to have at least 3:1 contrast. WebKit already shows a clear ring.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Settings screen on the dark theme in Chromium and WebKit, When the deck-size options are shown, Then each unselected radio's boundary has at least 3:1 contrast against the page background
- [x] #2 Given a deck-size option is selected, When the options are shown, Then the selected one is still distinguishable from the unselected ones by more than colour alone, and the 44 x 44 target size is kept
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. app.css: custom radio (appearance none, 2px --text-muted ring; selected --chart-line ring + dot), forced-colors fallback to native
2. Appended sweep state 'Settings, deck-size radio rings' with pixel-contrast helper (0.5/1.5 px in, >=3:1), selected-dot and 44x44 checks, forced-colors check
3. Gates

Full spec: doit/TASK-2.17/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended), see doit/TASK-2.17/qa.md.

Build: custom CSS radios (2px --text-muted ring, --chart-line selected ring+dot, forced-colors native fallback); appended sweep state with pixel-contrast helper (red before fix, green after in 6 projects); helper samples from a whole-px page clip (recorded deviation); gate PASS (128 lines vs 80, warning).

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
Deck-size radios on Settings are now drawn with CSS: 2 px ring (8.57:1 unselected), selected ring and 24 px dot (7.95:1), 44x44 targets kept, native radios in forced-colors. Verified by a new layout-sweep pixel state (base fails at 1.79 Chromium / 1.18 WebKit; HEAD 7.7-8.57), axe 0, judge r1 PASS 4/4, CI green. Review assumptions A-1..A-3 (reused tokens, forced-colors fallback, canvas pixel decode) and Q-1 (auto-accepted look). Risks: half-pixel anti-aliasing at 45 degrees on Chromium DPR 1; no follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
