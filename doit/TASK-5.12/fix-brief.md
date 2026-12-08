# Fix brief — TASK-5.12 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] src/ui/app.css:advanced-badge-320-wrap-risk (code review)
- Where: src/ui/app.css:612
- Problem: At 320px a pressed Raise button (bold, 3px border) with its inline-block badge has about 2px spare locally. Wider fonts (CI Linux, Android) will wrap the badge and the name onto two lines, so the button grows and the sweep (or a real user) sees a ragged answer row.
- Evidence: Builder-reported 2px margin; the ::before is inline-block with min-width 1.5em plus a 4px right margin inside a flex 1 1 0 button with min-width 0 and no nowrap. Bold text is wider than regular and no state asserts the label stays on one line.
- Expected fix: Make the fit robust. Shrink the badge (min-width 1.25em, margin-right 2px, font-size 0.8em) and use padding 8px 4px. Add white-space: nowrap only together with this, since nowrap alone turns a wrap into overflow. Optionally have the sweep assert each answer button height equals the others.


## Orchestrator notes
- e2e/layout-sweep.spec.ts is unlocked (strengthen-only): you may add a check to the new "Advanced drill, keyboard only" state (or one additive 320px probe) that every answer button is one line / equal height at 320px, including a pressed bold Raise. Do not touch other states.
- Target real headroom: CI Linux fonts are wider; leave ≥10px horizontal spare for a pressed Raise at 320px locally, and report the numbers.
- Answer card heights must not grow (keep 44px buttons).
