File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-3.14 - Show-the-corrected-Trash-tier-definition-everywhere-tiers-are-taught.md

Task TASK-3.14 - Show the corrected Trash tier definition everywhere tiers are taught
==================================================

Status: ○ To Do
Priority: Medium
Ordinal: 121000
Created: 2026-12-08 14:52 (UTC)
Labels: follow-up, feature, dream-limit-flash
Milestone: m-2
Parent: TASK-3 - Learn the chart

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 7 total):
└─ TASK-3.13 - Decide whether the five tier definitions should match the chart exactly [completed]
   └─ TASK-3.1 - Read lesson 1 Hand tiers from the Learn screen [completed]
      ├─ TASK-1.3 - Compute every hand's tier from the chart [completed]
      │  └─ TASK-1.2 - Read any chart cell from the bundled full-ring chart [completed]
      │     └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
      └─ TASK-2.9 - Choose any shipped activity from Home [completed]
         └─ TASK-2.1 - Open Home and start a Basic drill [completed]
            └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Description:
--------------------------------------------------
Why: TASK-3.13 (user decision, 2026-12-08) changed REQ-004.8's Trash definition from "folds everywhere" to "folds outside the big blind", because all 96 trash hands check or call in the big blind. The app still shows the old text in src/core/tier/tier.ts TIER_DEFINITIONS, which feeds lesson 1, the tier view and Basic feedback reasons (REQ-022.2). Playable stays "opens from the middle seats". Several locked tests assert the old text (tier.test.ts, basic-reason.test.ts, lessons.content.test.ts, Learn.test.tsx, Chart.tiers.acceptance.test.tsx); re-pin them to the new wording without dropping any assertion.

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given lesson 1, When it lists the five tier definitions, Then Trash reads "folds outside the big blind" and the other four are unchanged
- [ ] #2 Given a Trash hand answered in a Basic drill, When the feedback reason shows, Then it reads "Trash: folds outside the big blind."
- [ ] #3 Given the tier view of the chart, When the tier definitions are shown, Then Trash reads "folds outside the big blind"
- [ ] #4 Given the README and the app source, When searched for "folds everywhere", Then no user-visible text still uses it

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

