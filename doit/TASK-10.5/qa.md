# Q&A — TASK-10.5 (autopilot)

## Q-1 — Does hidden time count in the stored answerMs?
Recommended: no, while the timer is on — answerMs is the time the card was visible (a time-out stores its timer length; SPEC-03's answer stores 2000). Timer Off: unchanged (listener attached only when the timer is on, A-5). **Answer: auto-accepted (recommended)**

## Q-2 — Re-pins of TASK-10.4's locked tests
Recommended: none — new tests in new files; Clock/useCountdown additions are optional so existing tests compile and pass unchanged. **Answer: auto-accepted (recommended)**
