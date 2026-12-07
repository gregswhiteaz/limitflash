# Q&A — TASK-3.7 (autopilot)

## Q-1 — Text of lessons 4 and 5 (spec §5)
4 pages each (86/71/73/116 and 77/86/94/110 words), 11 action examples per lesson matched to the chart, free-text rule kept. Recommended: approve as drafted.
**Answer: auto-accepted (recommended)** — DoD#1 (user sign-off) NOT ticked; listed for user review.

## Q-2 — Lesson 5 raise vs raise-and-calls mix
Recommended: pick the spot uniformly from the 11 drillable spots (today's dealAdvancedPractice; raise ≈ 54.5%; 931/1,000 runs contain both). Alternative: situation 50/50 first.
**Answer: auto-accepted (recommended)**

## Q-3 — Locked-test re-pins (no assertion or sweep state removed)
- src/ui/Learn.test.tsx :101–105, :128–132 (TASK-3.1): 5-lesson list.
- src/ui/Learn.advanced-practice.test.tsx :105–109 (TASK-3.6): 5-lesson list.
- src/ui/Learn.practice.test.tsx :83–85 (TASK-3.2): fake no-practice lesson 4 → 6 "Re-raises".
- src/core/lesson/advanced-practice.test.ts :83–89 (TASK-3.6): same move 4 → 6.
- e2e/layout-sweep.spec.ts (13 owners): openLessonAdvancedFeedbackFixture renders the real AdvancedFeedback (SB unopened Q8s) with an exact feedback-lines check; import ADVANCED_FIXTURES → LESSON_FIXTURES; 5 states appended.
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted there.
