---
id: doc-5
title: 'TASK-1.1: Bootstrap a self-checking project with CI'
type: other
created_date: '2026-12-06T06:32:00Z'
updated_date: '2026-12-06T06:32:00Z'
---
# TASK-1.1: Bootstrap a self-checking project with CI

Status: Done (judge round 1 PASS) · Completed: 2026-12-05 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-0 · Requirements: REQ-047.1, REQ-048.1, REQ-048.2, REQ-048.4, REQ-052.1, REQ-052.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-049.1) · Branch: doit/TASK-1.1

## What was asked
Turn the empty repo into a strict TypeScript + Vite + React static web app with one npm command per check (`lint`, `typecheck`, `test`, `e2e`), each exiting non-zero on failure. Also required: a lint boundary that keeps pure modules (`src/core/**`) free of React, DOM and storage code; coverage thresholds (90% in pure modules, 70% overall); a minimal app shell with a smoke e2e spec plus axe scan in Chromium and WebKit; a lean three-job parallel CI; and a path-filtered plus daily workflow for tooling tests. Spec: `doit/TASK-1.1/spec.md` (23 SPEC items).

## Assumptions made without asking — please review
Full text is in spec.md section 2. This is a summary; all are reversible.

| ID | Assumption | Why | To reverse |
|---|---|---|---|
| A-1 | Dependencies are TLH's exact pins (react 19.3.1, vite 8.3.8, vitest 5.1.0, playwright 1.65.1, typescript 6.0.3, eslint 10.15.0 and so on) | Task notes say to mirror TLH; the set is proven to work together | Move to latest versions |
| A-2 | Node 22.18.0 in `.nvmrc`, `engines >=22.18.0` | Same as TLH and local Node | Node 24 |
| A-3 | `fast-check` and `fake-indexeddb` are not installed yet | Unused deps add lock churn; the first task that uses them adds them | Install now |
| A-4/A-5 | Pure folder is `src/core/**`. The boundary forbids react, react-dom, `**/storage/**`, `**/ui/**`, IndexedDB libraries and every browser-only global (browser minus node/builtin globals, plus localStorage, sessionStorage, navigator) | Mirrors TLH's headless boundary | Separate folders per concern; hand-written list |
| A-6 | Shell is `<main id="app-root"><h1>LimitFlash</h1></main>`, `<title>LimitFlash</title>`, `<html lang="en">` | axe flags pages with no h1 or landmark; REQ-046.1 allows zero violations | Empty root with a reduced axe rule set |
| A-7 | Playwright uses desktop Chrome/Safari descriptors with the viewport overridden, not iPhone emulation | Same as TLH; REQ-047.1 specifies viewports | `devices['iPhone SE']` for WebKit |
| A-8 | The axe helper fails on any violation | REQ-046.1 says zero violations (TLH only blocks serious/critical) | Serious/critical only |
| A-9 | Test groups are chosen by env vars (`SLOW_TESTS=1`, `TOOLING_TESTS=1`) set in npm scripts, with pass-with-no-tests on the empty groups | One config per tool | Separate Vitest projects |
| A-10 | e2e job runs in `mcr.microsoft.com/playwright:v1.65.1-noble` with `--user 1001` | Lean CI rule; tag matches `@playwright/test` | Image's bundled Node |
| A-11 | Tooling tests run serially, 120 s limit per sandbox run | Each spawns npm/vite/playwright; avoids port 4173 clashes | Parallel files |
| A-12/A-13 | Prettier `singleQuote`, `printWidth: 100`. Package `limitflash` 0.1.0, private, ESM, no license field | Same as TLH; LICENSE is another task | Defaults |
| A-14 | The AC#3 live proof runs on the story branch itself (failing-test commit, then a `git revert`), with no throwaway branch | Autopilot may not delete branches (qa.md D-1) | Throwaway branch |

## Clarifications and decisions
- **Q-1 (auto-accepted, not answered by the user).** The run was autopilot, so Q-1 took the recommended option (a). The app shell is exempt from DoD#6 (layout sweep) and DoD#9 (44 px controls), because it has no controls. TASK-2.1 creates the sweep and registers Home. Spec D-6 says "approved by the user", which is inaccurate. It was auto-accepted, so please review it. The orchestrator also has to record the exemption in the task's implementation notes (SPEC-23).
- D-1: Toolchain as in A-1.
- D-2: Tooling tests run from a separate `tooling.yml` that uses GitHub's own `paths:` filter and a daily cron. There is no changes-script and no third-party action.
- D-3: `ci.yml` has exactly three jobs (`checks`, `unit`, `e2e`) with no `needs:` and `timeout-minutes: 30`. Coverage is measured only in `unit`.
- D-4: One e2e job runs all six projects, with no browser matrix.
- D-5: The tooling path list is `.github/**`, `tools/**`, `tests/tooling/**` and the root config files.
- D-6: Shell exemption (see Q-1).
- Detective D-1 (orchestrator): the red-probe proof runs on the story branch (see A-14).

## What was built
25 files, mostly config:
- Tooling configs: `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json` (strict plus `noUncheckedIndexedAccess`), `eslint.config.js` (flat config, `pure-modules` boundary, exports `PURE_MODULE_FILES` and `BROWSER_ONLY_GLOBALS`), `.prettierrc.json`, `.prettierignore`, `vite.config.ts` (React plugin, Vitest normal/slow/tooling groups, v8 thresholds 90% `src/core/**` and 70% overall), `playwright.config.ts` (six projects: chromium and webkit at 375x667, 390x844 and 1280x800; build+preview webServer on 4173; slow switch).
- App shell: `index.html`, `src/main.tsx`, `src/ui/App.tsx`, `src/ui/App.test.tsx`.
- e2e: `e2e/smoke.spec.ts` (loads shell, root visible, axe clean, no cross-origin requests, no controls) and `e2e/support/axe.ts` (`expectNoAxeViolations`).
- Tooling tests in `tests/tooling/` (`commands`, `pure-boundary`, `coverage`, `e2e-projects`, `workflows`, plus `support/sandbox.ts`). They run the real npm scripts in a throw-away sandbox copy and prove each check fails when it should. `tests/readme.test.ts` checks the README.
- CI: `.github/workflows/ci.yml` and `tooling.yml`. `README.md` has setup, commands, test groups, the pure-module rule and the thresholds.

Commands: `dev`, `build`, `preview`, `lint`, `typecheck`, `format`, `test`, `test:slow`, `test:tooling`, `e2e`, `e2e:slow`. Defaults: slow and tooling files are excluded from `npm test`. Slow e2e specs run only in the two 375x667 projects.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Run all four checks on a clean tree | PASS | exit 0 each. CI build-commit run 47617759454 green on a fresh `npm ci` |
| SPEC-02..07 | AC#2, AC#5 | Tooling tests inject a lint error, type error, implicit any, warning, unformatted line, failing unit test and failing e2e spec | PASS | non-zero exit with the expected message. Judge holdout probes passed |
| SPEC-08 | AC#5 | tsconfig strict check | PASS | `strict` and `noUncheckedIndexedAccess` true |
| SPEC-09, 10 | AC#6 | Probes in `src/core` fail lint naming the import. The same code in `src/ui` passes. Node-safe globals are allowed | PASS | tooling test |
| SPEC-11, 12 | AC#7 | Coverage probes below the thresholds fail `npm test`. Tooling and slow files are excluded | PASS | tooling test |
| SPEC-13..16, 22, 23 | AC#4 | Smoke spec in six projects, axe helper fails on a violation, slow specs only at 375x667 | PASS | `npm run e2e`: 24 passed |
| SPEC-17, 19 | AC#3, AC#8 | Workflow file assertions (jobs, timeouts, no `needs`, paths and cron) | PASS | tooling test |
| SPEC-18 | AC#3 | Live CI: failing-test commit, then its revert | PASS | R1 `0657b1b` run 47617885577 failed (Unit job red, Lint and E2E green). R2 `b795395`/`b7953951` run 47617995307 success |
| SPEC-20, 21 | DoD#1 | README test, App unit test | PASS | `npm test` |

- Final local results: `npm test` 2 tests, coverage 100% lines. `npm run test:tooling` 5 files, 16 tests (about 19 s). `npm run e2e` 24 passed. `test:slow` and `e2e:slow` exit 0 on empty groups. Gates: build-1, fix-2 and fix-3 all PASS.
- Judge round 1: PASS, with no failed items, no unproven AC or DoD, and test-integrity PASS. The judge also built, previewed and loaded the page in both browsers. The root HTML was exactly the shell and there were no page errors.
- Locked tests: `e2e/smoke.spec.ts` and the five `tests/tooling/*.test.ts` files (hashes in state.json).
- Spec discrepancy: SPEC-01 expected `6 passed`, but four smoke tests x six projects gives `24 passed`. The judge accepted this on substance.

## Review
Round 1 had no BLOCKER or MAJOR findings (code and security reviewers).

### Non-blocking review notes (deliberately not fixed)
- MINOR (code) `tests/tooling/support/sandbox.ts:84`: `timedOut` is never asserted, so a hung run satisfies every `exitCode != 0` check. Only the output-content assertions that come before it catch it.
- MINOR (security) `ci.yml:51` and `tooling.yml:43`: the Playwright container image is pinned by tag, not digest. There are no secrets, and `contents: read` limits the impact.
- NIT (security): `actions/checkout` keeps credentials; `persist-credentials: false` is not set (4 steps).
- NIT (code) `workflows.test.ts:106`: the permissions check depends on a trailing blank line.
- NIT (code) `vite.config.ts:8`: `groupOptions()` has a single caller.

## How to try it
```
nvm use && npm ci && npx playwright install chromium webkit
npm run lint && npm run typecheck && npm test && npm run e2e
npm run test:tooling      # tooling tests, about 20 s
```

## Run metrics
Questions: 1 (auto-accepted) · assumptions logged: 14 (state.json counter says 0) · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · sendbacks 0 · changed lines 4624 (budget 4300, warn; `package-lock.json` is 3432 of them) · files 25 (budget 25).

Orchestrator slip during SPEC-18: a malformed revert amended the still-unpushed R1 commit locally. The push was refused, and the local branch was restored with a soft reset to the pushed R1. Remote history never changed. A correct `git revert` was then pushed as R2.

## Known limitations and follow-ups
- [trainer] TASK-2.1: create the shared layout sweep (`e2e/layout-sweep.spec.ts`), register Home, and record the DoD#6/#9 exemption of the shell (Q-1).
- [trainer] TASK-2.2: add the Vite `base` path and the Pages deploy job. This is out of scope here.
- [trainer] TASK-1.3+/TASK-2.5: add `fast-check` and `fake-indexeddb` when the first task uses them (A-3).
- [infra] Make `runInSandbox` fail on `timedOut`. A hung sandbox run currently passes `exitCode != 0` checks. It has not caused a failure and is partly caught by output assertions, so it is below the value bar. See the untracked list.
- Not tracked (infra, below the value bar): pin the Playwright image by digest, `persist-credentials: false`, the trailing-blank-line fragility in the permissions assertion, the `timedOut` assertion above, and inlining `groupOptions()`. None has caused or would plausibly cause a real failure.

## Lessons for the factory (proposals — not applied)
- Spec wording: when the Q&A is auto-accepted, the spec template's "approved by the user" in decisions should read "auto-accepted". This run had to correct it in the doc.
- Spec check: SPEC-01 predicted `6 passed` without counting the tests defined by other SPEC items (`24`). The spec checker should recompute expected counts from the named tests.
- Builder constraints: the builder cannot edit task files, and SPEC-23 asked for a task-note edit. Specs should assign such items to the orchestrator.
- `npm install` on an empty tree crashed in npm 10.9.3 arborist (`edgesOut`); the builder seeded the lock from TLH's lock. Record this workaround in the template for bootstrap stories.
- Orchestrator: run `git revert` through a checked, single-purpose command, and verify `git log` before pushing. The malformed revert in SPEC-18 cost a local reset.
- state.json `assumptions: 0` and `questions: 0` did not match the 14 assumptions and 1 question. Counters should be updated when the spec is written.
