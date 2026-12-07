File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.17 - See-the-unselected-deck-size-choices-clearly-on-the-dark-theme.md

Task TASK-2.17 - See the unselected deck-size choices clearly on the dark theme
==================================================

Status: ○ To Do
Priority: Medium
Ordinal: 116000
Created: 2026-12-07 21:46 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-2 - Launch and choose

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 3 total):
└─ TASK-2.15 - See LimitFlash in TLH Trainer's colours and type [completed]
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]

Description:
--------------------------------------------------
From TASK-2.15 judge finding J-1-01: in Chromium the unselected deck-size radios on Settings render as dark grey discs with almost no outline on the #0e0f12 page after the dark theme. Labels and the blue selected state keep them usable and axe passes, but WCAG 1.4.11 asks UI component boundaries to have at least 3:1 contrast. WebKit already shows a clear ring.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the Settings screen on the dark theme in Chromium and WebKit, When the deck-size options are shown, Then each unselected radio's boundary has at least 3:1 contrast against the page background
- [ ] #2 Given a deck-size option is selected, When the options are shown, Then the selected one is still distinguishable from the unselected ones by more than colour alone, and the 44 x 44 target size is kept

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

