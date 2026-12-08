# Q&A — TASK-9.12 (autopilot)

## Q-1 — Text (user-visible)
Recommended: Settings button "Reset progress"; confirmation reuses TASK-2.7's text (h1 "Reset progress?", "This deletes your answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck on this device.", "Your settings are kept.", Cancel / Reset); failure alert "Progress couldn't be reset. Nothing was deleted." **Answer: auto-accepted (recommended)**

## Q-2 — Placement and focus (UX)
Recommended: button at the bottom of Settings after "Changes apply from your next deck."; confirmation replaces Settings content in place; focus to the "Reset progress?" heading; Cancel returns focus to the button; successful Reset goes to Home (#/). **Answer: auto-accepted (recommended)**

## Q-3 — Re-pins of locked tests
Settings.acceptance.test.tsx:155,165 (TASK-10.2) and Settings.timer.acceptance.test.tsx:101,111 (TASK-10.3): "no buttons" becomes exactly ['Reset progress'] (still no Save step; strengthen-only). layout-sweep: two appended states only. **Answer: auto-accepted (recommended)**
