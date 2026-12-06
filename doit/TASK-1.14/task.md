File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-1.14 - Make-a-failed-Pages-deploy-recoverable-by-re-running-the-deploy-job.md

Task TASK-1.14 - Make a failed Pages deploy recoverable by re-running the deploy job
==================================================

Status: ○ To Do
Priority: High
Type: task
Ordinal: 105000
Created: 2026-12-06 09:56 (UTC)
Labels: follow-up, dream-limit-flash
Milestone: m-1
Parent: TASK-1 - Trust every answer to the chart
References: doc-12

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 3 total):
└─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Description:
--------------------------------------------------
Why: main CI run 47635466200 (merge of TASK-1.7, a2cdf8d) failed only in 'Deploy to GitHub Pages' with the Pages service error 'Deployment failed, try again later'; all code checks were green. The flaky-CI policy says re-run the failed job once, but the re-run failed with 'Multiple artifacts named "github-pages" were unexpectedly found for this workflow run. Artifact count is 2', because the deploy job both uploads the Pages artifact and deploys it, so every re-run uploads a second copy. Main is red until a fresh deploy succeeds. Splitting the build/upload into its own unprivileged job and leaving only actions/deploy-pages in the privileged deploy job fixes re-runs and also resolves TASK-2.2's security MINOR (build ran while holding pages/id-token write).

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given ci.yml, When its jobs are read, Then the Pages artifact is built and uploaded by a job with no pages or id-token permission, and the deploy job runs only actions/deploy-pages (needs that job plus checks, unit and e2e; push to main only) and holds pages: write and id-token: write
- [ ] #2 Given a main run whose deploy job failed after the artifact upload succeeded, When only the failed jobs are re-run, Then exactly one github-pages artifact exists for the run and the re-run can deploy
- [ ] #3 Given the change is merged, When main's CI runs, Then deploy and deployed-smoke both succeed and the live site returns 200 under /limitflash/

Definition of Done:
--------------------------------------------------
No Definition of Done items defined

