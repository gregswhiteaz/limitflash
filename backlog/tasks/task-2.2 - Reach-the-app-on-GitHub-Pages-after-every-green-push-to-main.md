---
id: TASK-2.2
title: Reach the app on GitHub Pages after every green push to main
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.1
  - TASK-2.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-12
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to open the latest checked build of LimitFlash at its public GitHub Pages address, so that I can use it on my Mac and iPhone without running anything locally.

REQ-051: GitHub Actions builds the app and deploys it to GitHub Pages from the public repository on every push to main whose checks pass. The deploy job runs only after lint, typecheck, unit tests and e2e pass on main (REQ-051.1). The built app works under the Pages project path, for example /limitflash/ (REQ-051.2). CI itself is E01-S01.

## Requirements covered
- REQ-051 (Must): Hosting and deployment — The app shall be built by GitHub Actions and deployed to GitHub Pages from a public repository on every push to main whose checks pass.

Covers: REQ-051

## Notes
Vite base '/limitflash/' (or from env for local preview). Use actions/upload-pages-artifact + actions/deploy-pages, pinned by SHA like TLH's ci.yml, with `needs:` on the check jobs and `if: github.ref == 'refs/heads/main' && github.event_name == 'push'`.

Plan key: E02-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a push to main on which lint, typecheck, unit tests and e2e all pass, When the workflow runs, Then the deploy job publishes the build to GitHub Pages [REQ-051.1]
- [x] #2 Given a push to main on which any of lint, typecheck, unit tests or e2e fails, When the workflow runs, Then the deploy job does not run and the published site is unchanged [REQ-051.1]
- [x] #3 Given a push to a branch other than main or a pull request, When the workflow runs, Then nothing is deployed [REQ-051.1]
- [x] #4 Given the production build served under the path /limitflash/ with a stub Basic drill screen registered in the route table, When Home opens and the learner picks that entry, Then every asset loads from under /limitflash/ with no 404 and the stub screen opens (the real deployed Home-to-drill path is checked by TASK-6.1) [REQ-051.2]
- [x] #5 Given a successful deploy, When the e2e smoke spec runs against the deployed URL, Then Home shows the heading "LimitFlash" [REQ-051.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 README states the public site URL and that deploys happen only from green pushes to main
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. vite base /limitflash/
2. ci.yml: deploy job (needs checks/unit/e2e; push to main only; stock upload/deploy-pages; github-pages env) + deployed-smoke job (one spec, one project)
3. Build-time stub route for AC#4 + base-path e2e on a second preview server
4. Workflow-shape tooling test updated (unlocked, strengthen-only)
5. Post-merge live proof by orchestrator

Full spec: doit/TASK-2.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: base /limitflash/, deploy + deployed-smoke jobs (main only), build-time stub route + base-path e2e, workflow-shape test updated (unlocked, strengthen-only). Gate: first orchestrator run reported FAIL with no failing check recorded; re-run on the same tree PASS (fix-2). SPEC-10: branch CI 47627159314 shows deploy and deployed-smoke skipped (AC#3 live); Tooling 47627159414 success.

SPEC-11 live proof: main CI 47628120956 (deploy + deployed-smoke success) on 386bd39; live URL 200 with /limitflash/assets; local deployed smoke 1 passed.

Step 6a: no follow-ups (security MINOR and container-digest NIT recorded as infra below the value bar).

e2e/smoke.spec.ts unlocked for TASK-4.1 (spec D-2/D-5; re-pin, check count kept).

e2e/pages-base-path.spec.ts unlocked for TASK-4.1 (spec D-2/D-5; re-pin, check count kept).

e2e/pages-base-path.spec.ts unlocked for TASK-6.1 (feedback + Continue; re-pin, check count kept).

tests/tooling/workflows.test.ts unlocked for TASK-1.14 (deploy split; strengthen-only).

Locked test(s) unlocked by TASK-3.1 Q-3 (auto-accepted, autopilot): Learn added to production Home; append-only/count-update edits only, no assertion removed. See doit/TASK-3.1/qa.md.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

TASK-7.7 Q-1 (autopilot): locked button-list test re-pinned by value only to include the new 'End deck' button; no assertion dropped.

TASK-9.1 (autopilot): locked test re-pinned to include the new Progress activity entry; no assertion dropped.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

Locked e2e/deployed.spec.ts extended by TASK-2.8 Q-3 (auto-accepted): one additive CSP describe block; nothing dropped.

Locked test touched by TASK-2.15 (auto-accepted): palette tokens; colour checks re-pinned to tokens with token-value assertions, or a test appended; nothing dropped.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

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
Main now deploys to GitHub Pages (https://gregswhiteaz.github.io/limitflash/) via new deploy and deployed-smoke jobs in ci.yml, gated on checks/unit/e2e and push to main; build served under /limitflash/ (Vite base). Verified: tooling workflow-shape test, base-path e2e (production and stub build journey), lint/typecheck/unit/e2e green; branch run skipped deploy; after merge 386bd39 main CI 47628120956 deployed, deployed-smoke passed, live URL 200. Judge round 2 PASS on all 11. Review: assumptions A-1..A-9 to review (dev URL now /limitflash/; AC#2 proven by workflow shape only). Risks: deploy job builds while holding pages/id-token write (MINOR, not tracked).
<!-- SECTION:FINAL_SUMMARY:END -->
