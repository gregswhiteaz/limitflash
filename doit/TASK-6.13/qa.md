# Q&A — TASK-6.13 (autopilot)

## Q-1 — How to mark the dealt cell in the compact grid below 560 px (user-visible; re-pins a locked sweep check)
Recommended (A): two 3px --ink-dark bars above and below the text (inset box-shadow) plus padding 5px 0 on that cell, inside @media (max-width: 559px), no outline. Label clears the marker by >=1.5 px for all 169 hands at 320 and 375; tallest Basic state 636 <= 659 at 375x667. Re-pin the TASK-6.7 sweep outline check below 560 px to expect the bars and no outline (ring kept at 1280; other cells gain a shadow-none check; nothing dropped).
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts: TASK-6.7 entry outline loop re-pinned per Q-1 + one appended 169-cell state; unlocked under its owners (TASK-6.7 noted).
