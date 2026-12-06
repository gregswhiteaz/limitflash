---
id: doc-12
title: 'TASK-2.2: Reach the app on GitHub Pages after every green push to main'
type: other
created_date: '2026-12-06T08:33:00Z'
updated_date: '2026-12-06T08:33:00Z'
---
# TASK-2.2: Reach the app on GitHub Pages after every green push to main

Status: Done · Completed: 2026-12-06 · Epic: TASK-2 — Launch and choose · Milestone: m-0 · Requirements: REQ-051.1, REQ-051.2 · Branch: doit/TASK-2.2 (merged to main as 386bd39)

## What was asked
Every push to `main` whose `checks`, `unit` and `e2e` jobs all pass publishes the app to GitHub Pages at https://gregswhiteaz.github.io/limitflash/. After the deploy, a small smoke test opens the live URL and checks that Home shows "LimitFlash". Pull requests, other branches and red runs never deploy. The production build is served under `/limitflash/`, and an e2e test proves Home -> stub Basic drill -> Home works under that base. Spec: doit/TASK-2.2/spec.md.

## Assumptions made without asking — please review
No questions were asked. The orchestrator ran in autopilot and Pages had already been approved by the user.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `base: '/limitflash/'` is unconditional (dev, preview, build). `npm run dev` now serves at `http://localhost:5173/limitflash/` and `/` redirects there | yes | Path bugs show up locally | Make base env-driven in `vite.config.ts` |
| A-2 | The deployed smoke is its own job `deployed-smoke` (after `deploy`), in the Playwright container, one spec in one project | yes | `deploy` stays the stock Pages shape; browsers only come from the pinned container | Add the smoke as a step in `deploy` |
| A-3 | `baseURL` stays `http://localhost:4173`. Locked specs keep `page.goto('/')` and follow preview's 302 to `/limitflash/` | yes | Locked TASK-1.1/2.1 specs stay untouched | Change baseURL and rewrite the specs |
| A-4 | The stub screen is route `stub-basic` / `/stub-basic` / "Basic drill", not `basic` | yes | No clash with the real drill (TASK-4.1) | Rename the route |
| A-5 | Actions pinned by SHA: upload-pages-artifact v5.0.0, deploy-pages v5.0.1 | yes | Standing rule: stock actions pinned by SHA | Use an older pair |
| A-6 | AC#2 (red checks -> no deploy) is proven by workflow shape (`needs` on all three jobs, `if` with no `always()`/`failure()`/`cancelled()`), not by pushing a red commit to main | yes | A red push to the published branch is destructive | Do a live red push and revert |
| A-7 | `deploy` has `environment: github-pages`, `concurrency: pages` (no cancel) and job permissions of exactly `contents: read`, `pages: write`, `id-token: write` | yes | Stock Pages shape | Drop concurrency |
| A-8 | The deployed spec retries for up to 60 s (CDN lag) and skips without `DEPLOYED_URL` | yes | Avoids a flaky red right after a good deploy | Non-`.spec.ts` file chosen by config |
| A-9 | The stub build goes to `dist-e2e-stub/` (ignored by git, Prettier, ESLint) | yes | Two servers build at once and `vite build` empties its outDir | Different cache dir |

## Clarifications and decisions
- Q: none.
- D-1: deploy jobs live in the existing `ci.yml`, gated by `needs: [checks, unit, e2e]` and `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`. This follows the Lean CI rule. A separate `workflow_run` workflow was rejected.
- D-2: the stub Basic drill sits behind the build-time constant `__LIMITFLASH_E2E_STUB_ROUTES__`. `vite.config.ts` defines it from `LIMITFLASH_E2E_STUB_ROUTES=1`, so the production and deploy bundles never include it. Runtime query hooks and building the stub into the main e2e server were rejected. The latter would break the locked "no interactive controls" smoke.
- The locked `tests/tooling/workflows.test.ts` (TASK-1.1) was unlocked by the orchestrator for a strengthen-only change.

## What was built
- `.github/workflows/ci.yml`: new `deploy` job (needs all three checks, push to main only, builds, uploads `dist`, deploys via `actions/deploy-pages`, 30-minute timeout). It is the only job with `pages: write` and `id-token: write`. New `deployed-smoke` job (needs `deploy`, same container as `e2e`) runs `npx playwright test e2e/deployed.spec.ts --project=chromium-375x667` with `DEPLOYED_URL` from the deploy job's `page_url` output.
- `vite.config.ts`: `base: '/limitflash/'` and the stub-flag `define`.
- `playwright.config.ts`: two web servers (4173 production, 4174 stub build in `dist-e2e-stub`), both ready at `/limitflash/`. No web server when `DEPLOYED_URL` is set.
- `src/ui/routes.ts`, `src/ui/e2e-stub-routes.tsx`, `src/ui/build-flags.d.ts`: the stub entry is in `ROUTES` only when the flag is on.
- `e2e/pages-base-path.spec.ts`: asserts that every request is under `/limitflash/` with status < 400 and no failed request, on the production build and on the stub journey.
- `e2e/deployed.spec.ts`: the deployed-site smoke.
- `tests/tooling/workflows.test.ts`: exactly five jobs, no `needs`/`if`/`permissions` on the check jobs, a new deploy-gating test.
- `tests/readme.test.ts`, `README.md`: Deployment section, the URL, the rule, and the dev URL. The CI section no longer says "three parallel jobs".
- `.gitignore`, `.prettierignore`, `eslint.config.js`: `dist-e2e-stub`.
- No new dependencies. The diff from base to merge is 32 files, +2679/-28. This includes doit work files, so it is larger than the 330-line scope budget for product code.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Deploy gating shape (AC#1-3) | `tests/tooling/workflows.test.ts` | PASS | gates, judge rounds 1 and 2 |
| SPEC-02 | Production assets under `/limitflash/` (AC#4) | `e2e/pages-base-path.spec.ts` | PASS | gates |
| SPEC-03 | Stub Home -> drill -> Home (AC#4) | `e2e/pages-base-path.spec.ts` | PASS | gates |
| SPEC-04 | Default build has no stub | `e2e/smoke.spec.ts` | PASS | gates |
| SPEC-05 | Deployed smoke spec (AC#5) | `e2e/deployed.spec.ts` | PASS | skipped locally; passed against live URL |
| SPEC-06 | Existing e2e and layout sweep unchanged | `npm run e2e` | PASS | gates |
| SPEC-07 | lint, typecheck, unit coverage | `npm run lint && npm run typecheck && npm test` | PASS | gates |
| SPEC-08 | Tooling tests | `npm run test:tooling` | PASS | gates (spec said 27 tests, the real count is 19) |
| SPEC-09 | README URL and rule | `tests/readme.test.ts` | PASS | gates |
| SPEC-10 | Branch run skips deploy (AC#3) | `gh run view` on the branch run | PASS | CI run 47627159314 on 67f15a1; Tooling run 47627159414 |
| SPEC-11 | Main deploys, smoke passes (AC#1, AC#5) | post-merge `gh run view` and curl | PASS | merge 386bd39; main CI 47628120956: deploy and deployed-smoke success; live URL returns 200 with `/limitflash/assets/` references; local `DEPLOYED_URL=... npx playwright test e2e/deployed.spec.ts --project=chromium-375x667` gave 1 passed |

- Judge round 1: all SPEC items passed except SPEC-11, which cannot be proved before the merge (by design). Judge round 2, after the merge and with the live evidence, gave PASS on all 11 with no findings.
- Gates: the first gate run printed FAIL when the orchestrator ran it, although `gates/build-1.json` records PASS on every check. The re-run passed. The cause was not recorded.
- AC#2 (red checks never deploy) is proven by workflow shape only (A-6), not live.

## Review
Round 1 had no blocking findings.

### Non-blocking review notes (deliberately not fixed)
- Security MINOR: the `deploy` job runs `npm ci` and `npm run build` while holding `pages: write` and `id-token: write`. Suggested fix: build in an unprivileged job and pass the artifact to a deploy job, and set `persist-credentials: false` on checkout.
- Security NIT: the Playwright container is pinned by tag, not digest.
- Code NIT: `e2e/deployed.spec.ts` uses a `setTimeout` that is not in the spec but is needed for the retry.
- Code NIT: `DEPLOYED_URL ?? ''` exists only to satisfy the type checker.

## How to try it
- `npm run dev`, then open http://localhost:5173/limitflash/.
- `npm run e2e` runs both preview servers and the base-path specs.
- `DEPLOYED_URL=https://gregswhiteaz.github.io/limitflash/ npx playwright test e2e/deployed.spec.ts --project=chromium-375x667` checks the live site.
- `npm run test:tooling` before any push that touches CI or config paths.

## Run metrics
Questions 0 · assumptions 9 · review rounds 1 · judge rounds 2 · gate runs 2 · send-backs 0 · escalations 0 · changed lines +2679/-28 across 32 files, including doit artifacts.

## Known limitations and follow-ups
- AC#2 is shape-proven only; a live red-main run was deliberately not done.
- The real Basic drill and the deployed Home -> drill path belong to TASK-4.1 and TASK-6.1. Offline/PWA belongs to TASK-2.3/2.4, and CSP to TASK-2.8.
- No `[trainer]` follow-ups.
- Not tracked (infra, below the value bar):
  - Splitting the deploy build into an unprivileged job and setting `persist-credentials: false`. It needs a compromised npm dependency, which could tamper with the built site anyway. It has not caused a failure.
  - Pinning the Playwright container by digest. It has not caused a failure.

## Lessons for the factory (proposals — not applied)
- The spec writer should count tests from the runner's summary, not from `vitest list` line counts. The spec said 27 tooling tests and the real number was 19.
- Post-merge ACs worked well as a judge round 2 after the merge: round 1 passed everything provable, and round 2 passed on the live evidence. Keep this pattern for deploy stories.
- Record the cause when a gate run flips from FAIL to PASS with no code change. This run did not.
