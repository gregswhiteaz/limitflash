---
id: doc-17
title: 'TASK-1.14: Make a failed Pages deploy recoverable by re-running the deploy job'
type: other
created_date: '2026-12-06T10:15:00Z'
updated_date: '2026-12-06T10:15:00Z'
---
# TASK-1.14: Make a failed Pages deploy recoverable by re-running the deploy job

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: n/a (follow-up fix to TASK-2.2, REQ-051.1/051.2) · Branch: doit/TASK-1.14

## What was asked
This is a fix story for red main. Main CI run 47635466200 (the TASK-1.7 merge) failed only in the Pages deploy, with the Pages service error "Deployment failed, try again later". Following the flaky policy, the failed job was re-run once. The re-run failed with "Multiple artifacts named github-pages … Artifact count is 2", because the single `deploy` job both uploaded the Pages artifact and deployed it, so every re-run uploaded another copy.

Acceptance criteria, in plain terms:
1. A separate unprivileged job builds and uploads the artifact. The deploy job only deploys.
2. "Re-run failed jobs" on a failed deploy must not add a second artifact.
3. A fresh main run goes green.

The story also resolves TASK-2.2's security MINOR: the build used to run while holding `pages: write` and `id-token: write`. Spec: doit/TASK-1.14/spec.md.

## Assumptions made without asking — please review
All five were accepted by the orchestrator (autopilot). There were no ask items.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `deploy` keeps `contents: read`, `pages: write`, `id-token: write` although it no longer checks out code | yes | The locked permissions pin stays unchanged. `contents: read` adds no write scope | Drop `contents: read` from `deploy` and update the permissions regex in `tests/tooling/workflows.test.ts` |
| A-2 | `deploy` has `needs: [checks, unit, e2e, pages-build]` and keeps its `if:`. `pages-build` has `needs: [checks, unit, e2e]` and the same `if:` | yes | Literal reading of AC#1. Gating is unchanged in effect | Use `needs: pages-build` only (transitively equivalent) |
| A-3 | AC#2 is proven by the workflow shape plus GitHub's documented "Re-run failed jobs" semantics, not by a forced failure. A live re-run check (SPEC-05) is optional and only happens after a real failure | yes | A deploy failure cannot be forced without a real outage or a destructive change to `main` | Break `deploy` deliberately on `main` and revert |
| A-4 | README says to use **Re-run failed jobs**, not **Re-run all jobs**, and to push a new commit once the artifact has expired (one day) | yes | `upload-pages-artifact` defaults to `retention-days: 1`. "Re-run all jobs" would re-run `pages-build` and upload a second artifact | Set a longer `retention-days`, or add `workflow_dispatch` |
| A-5 | The new job is named "Build the Pages artifact" and its steps copy the existing step names | yes | Free text, follows the file's style | Rename |

## Clarifications and decisions
No questions were asked.
- D-1 (material): split into two jobs in the same `ci.yml`. It adds one CI job, but only on pushes to `main`, about 20 s of runner time. The Lean CI rule allows it because a real failure left main red and the documented recovery could not work. It uses stock actions with the existing pins and the layout the deploy-pages README documents. Rejected alternatives: deleting the old artifact first (needs a script and `actions: write`), `overwrite` or unique artifact names, and a separate `workflow_run` workflow.
- D-2: `pages-build` has no `permissions:` block, so it inherits the workflow's `contents: read`. Its checkout uses `persist-credentials: false`, so `npm ci` and the build cannot read the token from `.git/config`.

## What was built
- `.github/workflows/ci.yml`
  - New `pages-build` job (checkout with `persist-credentials: false`, setup-node, `npm ci`, build, `actions/upload-pages-artifact` with `path: dist`). It has no Pages or OIDC permission.
  - `deploy` is reduced to the single `actions/deploy-pages` step. It keeps its permissions, `environment`, `concurrency` and `page_url` output, and `needs` now includes `pages-build`.
  - `deployed-smoke` and the action pins are unchanged.
  - Job order is now `checks`, `unit`, `e2e`, `pages-build`, `deploy`, `deployed-smoke`.
- `tests/tooling/workflows.test.ts`
  - The file was locked by TASK-1.1 and TASK-2.2. It was unlocked for strengthen-only edits.
  - It now has a six-job list, re-pinned deploy assertions (needs `pages-build`, no build, upload or `run` steps, only `deploy-pages`), and a new `it` for `pages-build`.
- `README.md`: the CI and Deployment sections describe the two jobs and the "Re-run failed jobs" recovery (and when not to use "Re-run all jobs"). The strings that `tests/readme.test.ts` pins are kept.

Invariants now pinned by the test:
- `upload-pages-artifact` occurs once, inside `pages-build`.
- `pages: write` and `id-token: write` occur once each, inside `deploy`.
- `deploy` has no `run:` step.

No new dependencies. Gate changed lines: 115 (3 files).

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1, AC#2 | `pages-build` shape test, and the judge's independent parse of `ci.yml` (30 checks) | PASS | Round-1 mutations each fail the shape tests. In the live main run the single artifact was created inside the `pages-build` window |
| SPEC-02 | AC#1, AC#2 | `deploy` and job-list tests | PASS | Live: Deploy started after Build the Pages artifact completed, and succeeded |
| SPEC-03 | | `npm run test:tooling` | PASS | 6 files, 20 tests passed |
| SPEC-04 | | Branch CI run 47636390805 on bcb9f2c, Tooling run 47636390728 | PASS | The three Pages jobs were skipped on the branch |
| SPEC-05 | AC#2 | Optional live re-run of a real failed deploy | Not exercised | No real failure happened after the merge. The spec makes this item optional (A-3) |
| SPEC-06 | | README greps and `tests/readme.test.ts` | PASS | "Re-run failed jobs" present, "three parallel jobs" absent |
| SPEC-07 | | `npm test && npm run test:tooling`, lint, typecheck | PASS | 114 tests passed, 0 failed |
| SPEC-08 | AC#3 | Post-merge live proof | PASS | Merge 9cb8a1b. Main CI 47636926341: all six jobs green, 1 `github-pages` artifact, live site returned 200 with `/limitflash/assets/` references |

- Gate: 1 run, PASS.
- Judge round 1: 6 items PASS. SPEC-05 and SPEC-08 could not be proven yet (post-merge by design).
- Judge round 2: PASS on all 8. The product is unchanged since bcb9f2c. SPEC-05 is scored PASS only because the spec defines "not exercised" as satisfying it, not from live observation. What remains unproven live is GitHub's re-run selection, that `pages-build` is not re-run. It rests on GitHub's documented semantics and on the one-artifact evidence.

## Review
No blocking findings in round 1 (code and security reviewers). The security reviewer found no findings. It confirmed `pages-build` holds no write scope, `deploy` alone has the Pages and OIDC write scopes, and the gating skips both jobs for PRs, other branches and tags.

This resolves TASK-2.2's security MINOR (the build ran while holding `pages: write` and `id-token: write`).

### Non-blocking review notes (deliberately not fixed)
- NIT (code): `deploy` keeps `contents: read` although it no longer checks out code. This is A-1. It grants no write scope. If A-1 is rejected, drop the line and change the permissions regex in the test.
- Security residual, unchanged by this story: on a main push, compromised npm code in `checks`, `unit`, `e2e` or `pages-build` could still alter the `github-pages` artifact via the run's artifact token. It could do the same before, and it can no longer reach the Pages and OIDC token. Other jobs' checkouts still keep default credentials, which is out of scope here.

## How to try it
- `npm run test:tooling` for the workflow-shape tests, and `npm test` for the rest.
- If a deploy fails with a Pages service error, open the run and use **Re-run failed jobs**. Do not use **Re-run all jobs**. After one day the artifact expires, so push a new commit to `main` instead.

## Run metrics
Questions 0 · assumptions logged 5 (A-1 to A-5, accepted by the orchestrator) · review rounds 1 · judge rounds 2 · gate runs 1 · escalations 0 · sendbacks 0 · changed lines 115 (3 files).

## Known limitations and follow-ups
- J-2-01: SPEC-05 (a live re-run of a failed deploy) was not exercised. It is not a failure and it is optional per the spec. It is recorded only, and not tracked.
- A new `[trainer]`/`[infra]` task: none. This story is itself a follow-up.
- Not tracked (infra, below the value bar): no `workflow_dispatch` redeploy once the artifact has expired (A-4), and no Playwright container digest pin (TASK-2.2 NIT). Neither caused a failure here.
- Process: TASK-1.10 was paused before its spec while main was red, and resumes next.

## Lessons for the factory (proposals — not applied)
1. A CI job that both uploads an artifact and consumes it cannot be recovered with "Re-run failed jobs", because each re-run uploads another copy. Upload and consume in separate jobs. Proposal: add this to the CI guidance and to the spec template's workflow checks.
2. The flaky policy's single re-run should first check that the job is re-run-safe: does it upload artifacts or have other side effects? Here the blind re-run turned a transient Pages error into a second, different failure. Proposal: amend the flaky policy text accordingly.
