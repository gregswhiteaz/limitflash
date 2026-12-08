# Q&A — TASK-10.4 (autopilot)

## Q-1 — Countdown text, placement, screen readers (user-visible)
Recommended: "3 s left", right-aligned on the deck progress line as <span role="timer"> (adds 0 px, sweep asserts it); no colour change or animation; role=timer is aria-live off so no per-second announcements; the time-out is announced once by the existing Feedback status; removed once answered or timed out. **Answer: auto-accepted (recommended)**

## Q-2 — Re-pins of locked tests
Recommended: none — timer defaults to Off so existing drill tests are unchanged; the 3 new layout-sweep states are additive entries only (the file is unlocked under its owners for the append). **Answer: auto-accepted (recommended)**
