# TASK-2.9 Q&A (autopilot: /doit auto 500)

## Detective sweep (inline)
- Writer raised no ask items; labels fixed by REQ-010.1. Assumptions A-1..A-7 accepted.

## Q-1 Cross-story locked-test edit: e2e/layout-sweep.spec.ts (locked by TASK-2.1 and TASK-4.1)
Change: append one sweep state "Home with seven stub activities", one cut-off probe, and an optional per-state `check` hook (7 -> 9 test definitions). No assertion removed or loosened.
Options: unlock under owners with reason and append-only edit (Recommended) / new separate e2e file (breaks Lean CI rule: one shared sweep).
**Answer: auto-accepted (recommended)** — unlock under TASK-2.1 and TASK-4.1 with reason "TASK-2.9 Q-1"; note on both owner tasks.
