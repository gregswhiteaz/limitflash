---
id: TASK-1.14
title: Make a failed Pages deploy recoverable by re-running the deploy job
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T09:56:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - follow-up
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.2
references:
  - doc-12
documentation:
  - doc-17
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
- [x] #2 Given a main run whose deploy job failed after the artifact upload succeeded, When only the failed jobs are re-run, Then exactly one github-pages artifact exists for the run and the re-run can deploy
- [x] #3 Given the change is merged, When main's CI runs, Then deploy and deployed-smoke both succeed and the live site returns 200 under /limitflash/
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

Step 6a: no follow-ups (fix story; J-2-01 recorded only). Main green again.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Split the Pages deploy into an unprivileged pages-build job (persist-credentials false; builds and uploads the github-pages artifact once) and a deploy job that only runs deploy-pages, so 'Re-run failed jobs' no longer uploads a second artifact. Also resolves TASK-2.2's security MINOR (build no longer holds pages/id-token write). Verified: npm test 94 + tooling 20 pass, judge round 2 PASS on 8 items; after merge 9cb8a1b main CI 47636926341 had all six jobs green, 1 artifact, live site 200. Assumptions A-1..A-5 to review (A-1: deploy keeps contents: read). Risk: SPEC-05 live re-run not exercised (no real failure; optional); artifact expires after one day, so push a new commit then.
<!-- SECTION:FINAL_SUMMARY:END -->
