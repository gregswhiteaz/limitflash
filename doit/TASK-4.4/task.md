File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-4.4 - Answer-a-Basic-card-with-number-keys.md

Task TASK-4.4 - Answer a Basic card with number keys
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 42000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 09:24 (UTC)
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
As a learner on a Mac, I want to pick a tier with the keys 1 to 5, so that I answer at full speed without reaching for the mouse.

Keyboard shortcuts for Basic answers: 1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash; each shortcut is shown on its button. Every control on the Basic drill screen also works by keyboard alone (Tab focus, Enter/Space to activate). Advanced shortcuts (F, C or K, R) are E05's.

## Requirements covered
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-046

## Notes
Ignore shortcuts while a modifier key (Cmd/Ctrl/Alt) is held so browser shortcuts keep working.

Plan key: E04-S04 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given a Basic card is waiting for an answer, When the learner presses 1, 2, 3, 4 or 5, Then Premium, Strong, Playable, Speculative or Trash respectively is picked and graded [REQ-046.3]
- [ ] #2 Given a Basic card is shown, When the learner reads the answer buttons, Then each shows its shortcut: 1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash [REQ-046.3]
- [ ] #3 Given a Basic card is waiting for an answer, When the learner presses 0, 6 or F, Then no answer is picked and the card is unchanged [REQ-046.3]
- [ ] #4 Given a keyboard-only learner on the Basic drill screen, When they Tab to each answer and press Enter or Space, Then that tier is picked, and every control on the screen is reachable with a visible focus indicator [REQ-046.3]
- [ ] #5 Given the feedback is shown, When the learner presses Enter or Space while Ctrl, Cmd or Alt is held, Then no new card is dealt and the key's default browser action is not prevented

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

Implementation Notes:
--------------------------------------------------
AC#13 added from TASK-6.1 follow-up (judge J-1-01: modifier+Enter/Space also continues and swallows browser shortcuts; fix at src/ui/Feedback.tsx; doc-14).

