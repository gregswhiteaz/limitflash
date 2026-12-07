# Q&A — TASK-6.11 (autopilot)

## Q-1 — Re-pin locked e2e journeys that answer right after Continue
The new answer-side guard makes each pointer answer click after Continue wait ~0.8 s (≈ +73 s of e2e test time; basic-drill-seed near its 60 s limit). Recommended (a): change `.click()` → `.press('Enter')` at e2e/basic-drill-seed.spec.ts:42 and :44 (TASK-4.2), e2e/lesson-tick.spec.ts:55 (TASK-3.3), e2e/layout-sweep.spec.ts:508 (12 owners). No assertion changes; pointer Continue stays covered by pages-base-path, lesson-tick, layout-sweep, feedback-double-tap and the new spec. basic-drill-seed also drops back from ~27 s to ~3–5 s.
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted on the owner tasks.

## AC#3 finding (recorded)
Advanced drill cannot hit this bug today: over 60 cards per browser at 375×667, 390×844, 1280×800 and 320×568, Continue never overlaps the next card's answers (gap ≥ 104 px; 65 px at 320×568) because the table diagram returns under Continue. Guarded anyway (A-3) and pinned by a unit test.
