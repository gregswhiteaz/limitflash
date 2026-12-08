File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-3.13 - Decide-whether-the-five-tier-definitions-should-match-the-chart-exactly.md

Task TASK-3.13 - Decide whether the five tier definitions should match the chart exactly
==================================================

Status: ○ To Do
Priority: Medium
Type: task
Ordinal: 107000
Created: 2026-12-06 20:16 (UTC)
Updated: 2026-12-06 20:17 (UTC)
Labels: follow-up, spike, dream-limit-flash
Milestone: m-1
Parent: TASK-3 - Learn the chart
References: doc-28

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 6 total):
└─ TASK-3.1 - Read lesson 1 Hand tiers from the Learn screen [completed]
   ├─ TASK-1.3 - Compute every hand's tier from the chart [completed]
   │  └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
   │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   └─ TASK-2.9 - Choose any shipped activity from Home [completed]
      └─ TASK-2.1 - Open Home and start a Basic drill [completed]
         └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Description:
--------------------------------------------------
Raised by TASK-3.1 review and judge. The fixed REQ-004.8 tier definitions (src/core/tier/tier.ts TIER_DEFINITIONS, shown word for word in lesson 1 and later in TASK-6.6) don't all match the bundled chart: 'Trash: folds everywhere' is wrong for 105 trash cells that call at BB behind limpers (e.g. 72o, Q7s); 'Playable: opens from the middle seats' is arguably loose, since A9s, KTs and KQo first open at UTG+1 (Early). This is a requirements-level wording choice for the user, so it is a spike.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the definition/chart mismatches listed in this task, When the user reviews them, Then the user's decision (keep the REQ-004.8 wording, or the new wording for each affected tier) is recorded in this task's notes and, if changed, in requirements.md REQ-004.8

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

