# TASK-2.7 Q&A (autopilot: /doit auto 500)

## Q-1 Reset confirmation text and scope
Recommended: confirmation replaces the message on the same screen. Heading "Reset progress?"; body "This deletes your answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck on this device." plus "Your settings are kept." or "Your settings can't be read and will return to their defaults."; buttons Cancel and Reset (as TASK-9.12); Reset also clears the (empty) decks store.
Options: as recommended / keep deck records / "Delete progress" label / pop-up dialog.
**Answer: auto-accepted (recommended).** Not a stop: the deletion is the user-approved REQ-043.7 behaviour, behind an explicit confirmation; autopilot itself deletes nothing.

## Q-2 Placement of "Progress won't be saved on this device"
Recommended: one-line banner above every screen for the session, no dismiss control.
**Answer: auto-accepted (recommended).**

## Q-3 Stored settings format
Recommended: `{ deckSize: 10|20|30|50, timer: 'off'|'3s'|'5s'|'10s' }` (matches the locked TASK-2.5 harness); no value = defaults (20, Off); anything else unreadable; Reset with unreadable settings deletes the value.
**Answer: auto-accepted (recommended).** Flag for user review: persisted format.

## Detective override of A-3 (orchestrator decision, logged as assumption)
Writer's A-3 shows the "couldn't be loaded" message when ONLY the settings are unreadable. Then the only way forward is Reset, which (settings unreadable) would also delete perfectly readable progress: avoidable data loss. Decision: when progress reads fine and only settings are unreadable, use the defaults silently (deck size 20, timer Off), as TASK-10.2's note already says, and show no message. The message appears only when progress data (answers, schedules, lessonTicks, progress, decks) is unreadable or an answer record fails validation. AC#5/AC#6 are unaffected (both have unreadable progress). Reversible; flag for user review.

## Locked-test edit (auto-accepted, recommended)
Append-only edit to e2e/layout-sweep.spec.ts: one import + four SWEEP_STATES entries. Unlock under TASK-2.1, TASK-4.1 and TASK-2.9 (whichever own it) with reason "TASK-2.7 appends four SWEEP_STATES entries and one import; no existing line changes".
