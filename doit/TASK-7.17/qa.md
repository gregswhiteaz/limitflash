# Q&A — TASK-7.17 (autopilot)

## Q-1 — Behaviour when a newer version takes over mid-deck (user-visible, persisted data)
Recommended (b): blocking reload notice; no feedback for the unsaved answer (keeps REQ-028.1); stored progress untouched; Resume deals that card again. **Answer: auto-accepted (recommended)**

## Q-2 — Notice wording (user-visible text)
Recommended: heading "LimitFlash was updated in another window", body "Reload to keep going. Your saved progress is kept.", button "Reload". **Answer: auto-accepted (recommended)**

## Q-3 — Append one state to locked e2e/layout-sweep.spec.ts
Recommended: yes, append only ("Basic drill, updated in another window", drillCard, ≥32 px CI headroom). **Answer: auto-accepted (recommended)**
