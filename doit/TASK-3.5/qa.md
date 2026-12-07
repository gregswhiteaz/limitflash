# Q&A — TASK-3.5 (autopilot)

## Q-1 — "Start here" marker text, placement and accessibility
Recommended (a): text "Start here" in the Learn <li> after the <a>, as a non-focusable span#home-start-here.start-here; the link carries aria-describedby only while shown (name stays "Learn"); li becomes a flex row with 12px gap, span font-weight 600. Learn box ~90px narrower than the others. Alternatives: overlay inside the box; text inside the link (needs re-pins); separate line above.
**Answer: auto-accepted (recommended)**

## Locked-test edits
- e2e/layout-sweep.spec.ts (15 owners): one state "Home, Start here" added right after "Home"; additive only.
**Answer: auto-accepted (recommended)** — unlocked under each owner; noted there.
