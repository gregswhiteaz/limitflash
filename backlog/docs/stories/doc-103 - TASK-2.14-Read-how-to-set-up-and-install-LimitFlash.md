---
id: doc-103
title: 'TASK-2.14: Read how to set up and install LimitFlash'
type: other
created_date: '2026-12-08T06:37:00Z'
updated_date: '2026-12-08T06:37:00Z'
---
# TASK-2.14: Read how to set up and install LimitFlash

Status: Done · Completed: 2026-12-07 · Epic: TASK-2 — Launch and choose · Milestone: m-2 · Requirements: REQ-054.1, REQ-054.2 · Branch: doit/TASK-2.14

## What was asked
A learner can read how to set up the project and how to install the app on Mac and iPhone, every npm command is documented, and the public repo has a LICENSE. Most README content already existed; this story fills the gaps and adds a test that can fail. Spec: doit/TASK-2.14/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Install steps go in a new `## Install the app` section right after `## Setup`; the Deployment paragraph stays | yes | Visible on first screen; TASK-2.3 checks grep the Deployment text | Move the section or the sentence |
| A-2 | A script counts as listed when the README has it in backticks (`` `npm test` ``, else `` `npm run <name>` ``) | yes | Matches the README table; stops `e2e` matching inside `e2e:slow` | Change `listedCommand` in the test |
| A-3 | One test file, `tests/docs.acceptance.test.ts`, in the normal `npm test` group | yes | Cheap, same pattern as the privacy acceptance test | Split the file |

To review (user): the LICENSE holder "GS White" and its wording. The repo is public, so confirm both are what you want. Q-1 (wording) and Q-2 (`"license": "UNLICENSED"` in package.json) were auto-accepted with the recommended option.

## Clarifications and decisions
- Q-1 LICENSE wording: auto-accepted (all rights reserved, no licence granted, no email address).
- Q-2 package.json license field: auto-accepted (`UNLICENSED`).
- D-1: new checks go in a new file; the locked `tests/readme.test.ts` (TASK-2.2) is untouched.

## What was built
- `LICENSE` (new): "Copyright (c) 2026 GS White. All rights reserved." and a no-licence-granted notice.
- `README.md`: `## Install the app` after Setup, with Mac Chrome, Mac Safari and iPhone Safari steps and the site URL.
- `tests/docs.acceptance.test.ts` (new): LICENSE check, install-section check, and a check that every `package.json` script is listed in the README, with a helper `missingCommands(scripts, readme)`.
- `package.json` and `package-lock.json`: `"license": "UNLICENSED"`.
- No change under `src/`, `e2e/`, `tools/` or `index.html`.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | LICENSE wording | acceptance test | Pass | judge round 1 |
| SPEC-02 | Setup and install steps | acceptance test | Pass | judge round 1 |
| SPEC-03 | Every script listed | acceptance test | Pass | judge round 1 |
| SPEC-04 | Check names an unlisted script | acceptance test | Pass | judge failed it on a holdout script |
| SPEC-05 | lint, typecheck, `npm test`, coverage | command | Pass | gates/*.json (5 gate runs) |
| SPEC-06 | No src/e2e/tools/index.html change | git diff | Pass | judge round 1 |

- Judge round 1 passed all 6 items; no send-backs.

## Review
No blocking findings. Security review skipped: the change is documentation plus a one-line metadata edit.

### Non-blocking review notes (deliberately not fixed)
- One MINOR in round 1: the bare `Install` needle also matched the section heading. It was fixed in this task (test unlocked, strengthened, re-locked). Nothing else open.

## How to try it
- `npx vitest run tests/docs.acceptance.test.ts`
- Add a throwaway script to `package.json` and rerun: the test fails and names it.
- Read `README.md` ("Install the app") and `LICENSE`.

## Run metrics
Questions 0 asked (2 auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 5 · escalations 0 · changed lines about +102/-0 excluding the backlog task file and doit artifacts (git shortstat incl. backlog file: 116 insertions, 14 deletions).

## Known limitations and follow-ups
None.

## Lessons for the factory (proposals — not applied)
None; the one MINOR was caught by review and fixed in-task.
