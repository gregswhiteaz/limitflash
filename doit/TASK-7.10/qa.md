# Q&A — TASK-7.10 (autopilot)

## Q-1 — Cache retention on activate (service worker)
Recommended (a): keep activate as is (delete old precache, then claim) and add a single-bundle guard (SPEC-04). **Answer: auto-accepted (recommended)**

## Q-2 — IndexedDB version bump while another window is mid-deck (latent data-loss bug)
Recommended: out of scope here; follow-up task. **Answer: auto-accepted (recommended)** — created TASK-7.17.

## Q-3 — Append a test to locked e2e/update.spec.ts (owner TASK-2.10)
Recommended: yes; the existing test stays byte-for-byte; note on TASK-2.10. **Answer: auto-accepted (recommended)**
