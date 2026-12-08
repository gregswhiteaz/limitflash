# Q&A — TASK-7.14 (autopilot)

## Q-1 — How CI meets AC#3 (CI cost, Lean CI)
Recommended: one final step in the existing e2e job, step-level `if:` push to main only, running only e2e/card-speed.slow.spec.ts (~20–40 s on main). No new job, no re-pin. **Answer: auto-accepted (recommended)**

## Q-2 — How "painted" is measured
Recommended: test-only Performance marks — start at the input event's timeStamp; end in a MessageChannel callback queued from the next requestAnimationFrame after the new card/feedback appears. No app code. **Answer: auto-accepted (recommended)**

## Q-3 — Keyboard or click
Recommended: keyboard (1–5, Enter); clicks add ≤6 ms p95 but wait out the 500 ms tap guard (84 s vs 3 s). **Answer: auto-accepted (recommended)**

## Q-4 — Does the 150 ms fade count?
Recommended: no — stop at the first painted frame containing the new card/feedback (normal motion). **Answer: auto-accepted (recommended)**
