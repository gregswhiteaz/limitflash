# Q&A — TASK-4.4 (autopilot)

## Q-1 — How the shortcut looks on each button (user-visible)
Recommended: a small key badge before the name, e.g. "[1] Premium" — 1.5em rounded box, 1px border in an existing muted token, name still centred; drawn via CSS ::before from data-shortcut.
**Answer: auto-accepted (recommended)**

## Q-2 — Accessible name stays the tier name, key via aria-keyshortcuts (accessibility interface)
Recommended: yes — aria-label is the tier name, aria-keyshortcuts="n"; no locked test changes.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts: one appended state (additive), unlocked under its owners.
