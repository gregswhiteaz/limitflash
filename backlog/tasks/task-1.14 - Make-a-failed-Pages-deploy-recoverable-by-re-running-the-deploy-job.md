---
id: TASK-1.14
title: Make a failed Pages deploy recoverable by re-running the deploy job
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T09:56:00Z'
updated_date: '2026-12-06T10:12:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.2
references:
  - doc-12
parent_task_id: TASK-1
priority: high
type: task
ordinal: 105000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: main CI run 47635466200 (merge of TASK-1.7, a2cdf8d) failed only in 'Deploy to GitHub Pages' with the Pages service error 'Deployment failed, try again later'; all code checks were green. The flaky-CI policy says re-run the failed job once, but the re-run failed with 'Multiple artifacts named "github-pages" were unexpectedly found for this workflow run. Artifact count is 2', because the deploy job both uploads the Pages artifact and deploys it, so every re-run uploads a second copy. Main is red until a fresh deploy succeeds. Splitting the build/upload into its own unprivileged job and leaving only actions/deploy-pages in the privileged deploy job fixes re-runs and also resolves TASK-2.2's security MINOR (build ran while holding pages/id-token write).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given ci.yml, When its jobs are read, Then the Pages artifact is built and uploaded by a job with no pages or id-token permission, and the deploy job runs only actions/deploy-pages (needs that job plus checks, unit and e2e; push to main only) and holds pages: write and id-token: write
- [ ] #2 Given a main run whose deploy job failed after the artifact upload succeeded, When only the failed jobs are re-run, Then exactly one github-pages artifact exists for the run and the re-run can deploy
- [ ] #3 Given the change is merged, When main's CI runs, Then deploy and deployed-smoke both succeed and the live site returns 200 under /limitflash/
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. ci.yml: new pages-build job (build + upload, no write permissions, persist-credentials false); deploy runs only deploy-pages
2. Re-pin workflows.test.ts (unlocked under TASK-1.1, TASK-2.2): new it for pages-build; deploy has no build/upload
3. README: how to recover a failed deploy (Re-run failed jobs)
4. Post-merge: fresh main run green and live site 200 (orchestrator)

Full spec: doit/TASK-1.14/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: pages-build job (build + upload, no write permissions, persist-credentials false); deploy runs only deploy-pages; workflow test re-pinned (strengthen-only, tooling 19->20); README recovery note. Gate PASS (115 lines, 3 files). SPEC-04: branch CI 47636390805 green with pages-build, deploy, deployed-smoke skipped; Tooling 47636390728 green.

SPEC-08 live proof: main CI 47636926341 all six jobs success on 9cb8a1b; one github-pages artifact; live URL 200. Main green again (was red since 47635466200). SPEC-05 optional re-run not exercised.
<!-- SECTION:NOTES:END -->
