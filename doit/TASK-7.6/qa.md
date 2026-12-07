# Q&A — TASK-7.6 (autopilot)

## Q-1 — Home entry text and placement (user-visible text)
Recommended (a): a line between the h1 and the Activities list with link "Resume deck" (#/resume), described by "<Mode> · <n> cards left" ("1 card left"); ≥44 px; kept outside the Activities nav (locked link counts) and its name avoids "Basic drill"/"Advanced drill".
**Answer: auto-accepted (recommended)**

## Q-2 — Which slots offer Resume; invalid/stale slots (data discard)
Recommended (a): only a valid slot whose record is in-progress with 1 ≤ position < total; anything else shows no entry; an invalid slot logs one fixed console.error; nothing deleted or rewritten; the next deck start replaces the slot as today.
**Answer: auto-accepted (recommended)**

## Q-3 — Starting a new deck while a resumable one exists
Recommended (a): keep today's behaviour (TASK-7.15 A-9): opening a drill starts a new deck and replaces the slot; old record stays in-progress, its answers stay counted; discard choice is TASK-7.9.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — append one state ("Home, Resume deck"); additive only; unlocked under its owners.
