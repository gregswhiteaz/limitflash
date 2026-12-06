# Spec: TASK-1.14 — Make a failed Pages deploy recoverable by re-running the deploy job

Status: READY (approved 2026-12-06 by orchestrator in autopilot; no ask items)
Task: TASK-1.14 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: n/a (follow-up fix to TASK-2.2, REQ-051.1/051.2) · Dream: limit-flash

## 1. Summary
Main CI run 47635466200 (merge of TASK-1.7, a2cdf8d) failed only in "Deploy to GitHub Pages" with a Pages service
error. Re-running the failed job then failed with "Multiple artifacts named "github-pages" … Artifact count is 2". The
cause is that the single `deploy` job both uploads the artifact and deploys it, so each re-run uploads another copy.
This story splits that job in two. A new unprivileged `pages-build` job builds and uploads the artifact once. The
`deploy` job keeps only `actions/deploy-pages` and the Pages/OIDC write permissions. "Re-run failed jobs" then
re-runs only `deploy` (and `deployed-smoke`), and those reuse the one artifact. The split also fixes TASK-2.2's
security MINOR: the build no longer runs while holding `pages: write` and `id-token: write`.

## 2. Scope
- In scope:
  - `.github/workflows/ci.yml`:
    - a new `pages-build` job between `e2e` and `deploy`
    - `deploy` reduced to one `actions/deploy-pages` step, and its `needs` extended with `pages-build`
    - `deployed-smoke` unchanged
  - `tests/tooling/workflows.test.ts` (LOCKED, owned by TASK-1.1 and TASK-2.2; the orchestrator unlocks it,
    strengthen-only, see §10): a six-job list, re-pinned deploy assertions, and one new `it` for `pages-build`.
  - `README.md`: the CI and Deployment sections describe the two jobs and the "Re-run failed jobs" recovery.
- Not doing:
  - Any change to `checks`, `unit`, `e2e`, `deployed-smoke`, `tooling.yml`, the workflow-level `permissions`, the
    triggers, or the action pins. No new action, no `actions/configure-pages`, no scripts, no new npm script or
    dependency, no slow test.
  - `persist-credentials: false` on the checkouts of other jobs. Only `pages-build` gets it, as asked; other jobs are
    a separate hardening.
  - Pinning the Playwright container by digest (TASK-2.2 security NIT).
  - A `workflow_dispatch` trigger or another way to redeploy once the artifact has expired (A-4).
  - Forcing a Pages failure to show AC#2 live before or after the merge (A-3).
  - Editing `tests/readme.test.ts` (locked, TASK-2.2). Its strings stay in README unchanged (SPEC-06).
  - Getting main green by any route other than merging this fix. AC#3's fresh main run is the recovery.
- Scope budget: files=3, lines=100   (ci.yml ~40 changed, workflows.test.ts ~40, README.md ~20)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `deploy` keeps its exact job `permissions:` block `contents: read`, `pages: write`, `id-token: write`, even though it no longer checks out code | yes | AC#1 requires only that it holds `pages: write` and `id-token: write`. The existing locked pin (`tests/tooling/workflows.test.ts:123-125`) stays unchanged, and `contents: read` on its own adds no write scope | Drop `contents: read`, as in the deploy-pages README example (which lists only `pages` and `id-token`) |
| A-2 | `deploy` has `needs: [checks, unit, e2e, pages-build]` and keeps its `if:`. `pages-build` has `needs: [checks, unit, e2e]` and the same `if:` | yes | AC#1 says the deploy job "needs that job plus checks, unit and e2e; push to main only". Listing all four is literal and keeps the existing gating pin readable. GitHub skips `deploy` anyway when `pages-build` is skipped | `needs: pages-build` only, which is transitively equivalent |
| A-3 | AC#2 is proven by the workflow shape (SPEC-01, SPEC-02) and by GitHub's documented "Re-run failed jobs" semantics, not by a forced failure. A live re-run check (SPEC-05) is optional and happens only if a real deploy failure occurs after the merge | yes | A deploy failure can't be forced without a real Pages outage or a destructive change to `main`. The original failure already showed that an artifact from attempt 1 is visible to attempt 2 (the "Artifact count is 2" error) | Break `deploy` deliberately on `main` and revert |
| A-4 | README tells maintainers to use **Re-run failed jobs**, not **Re-run all jobs**, and to push a new commit once the artifact has expired (one day) | yes | `upload-pages-artifact` keeps the artifact for `retention-days` "1" by default (its `action.yml` at the pinned SHA). "Re-run all jobs" would re-run `pages-build` and upload a second artifact | Set a longer `retention-days`; add `workflow_dispatch` |
| A-5 | The `pages-build` job name is "Build the Pages artifact" and its step names copy the existing ones | yes | Names are free text and follow the file's style | Any other name |

## 3. Current system
- CI: `.github/workflows/ci.yml`.
  - Jobs `checks`, `unit` and `e2e` (lines 11-65) run in parallel, with no `needs`.
  - `deploy` (lines 67-103):
    - gating: `needs: [checks, unit, e2e]`, `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`
    - job permissions `contents: read`/`pages: write`/`id-token: write`, `environment: github-pages`,
      `concurrency: pages`, and output `page_url`
    - steps: checkout, setup-node, `npm ci`, `npm run build`, `actions/upload-pages-artifact@fc324d35… # v5.0.0`
      with `path: dist` (lines 97-100), then `actions/deploy-pages@368f8252… # v5.0.1` with `id: deployment`
      (lines 101-103)
  - `deployed-smoke` (lines 105-126) has `needs: deploy` and reads `needs.deploy.outputs.page_url`.
  - Workflow `permissions: contents: read` (lines 7-8).
- Workflow-shape test: `tests/tooling/workflows.test.ts`.
  - Helpers `section`, `jobsOf`, `containerImages` and `expectUsesPinnedBySha` are at lines 29-60.
  - `it` 1 (lines 63-112) pins the job list at line 70 (`['checks','unit','e2e','deploy','deployed-smoke']`), 30-minute
    timeouts for every job, and the banned strings.
  - `it` 2 (lines 114-155) pins the deploy gating, permissions, build, upload, deploy-pages, the counts of
    `pages: write`/`id-token: write` (exactly 1 each), and `deployed-smoke`.
  - The file is locked in `doit/TASK-1.1/state.json:45` and `doit/TASK-2.2/state.json:32` (snapshot: 51 asserts,
    `doit/TASK-2.2/state.json:150-153`).
- `tooling.yml` is path-gated on `.github/**` and `tests/tooling/**` (`.github/workflows/tooling.yml:3-33`), so the
  Tooling workflow runs on the branch push. `npm run test:tooling` currently reports `Tests 19 passed (19)` (runner
  summary, run 2026-12-06).
- README: the CI section (`README.md:98-102`) says "two more jobs follow … `deploy` and `deployed-smoke`". The
  Deployment section (`README.md:104-115`) says that `deploy` "builds the app and publishes `dist/`".
  `tests/readme.test.ts:42-54` (locked, TASK-2.2) requires five strings and forbids "three parallel jobs".
- Pinned action facts (read from the pinned SHAs):
  - `upload-pages-artifact` `action.yml`: artifact name `github-pages`, `retention-days` default `"1"`.
  - `deploy-pages` README: the artifact may be uploaded "in a separate job that doesn't execute until the upload is
    complete"; the deploy job needs `pages: write` and `id-token: write`. Its example is a separate `build` job plus
    `deploy: needs: build`.
- Re-run semantics evidence: in run 47635466200 the re-run's deploy-pages counted 2 `github-pages` artifacts, so
  attempt-1 artifacts are visible to later attempts of the same run (task description).
- Existing code to reuse:
  - `ci.yml` checkout/setup-node/`npm ci`/Build/Upload steps (lines 86-100) → moved verbatim into `pages-build`. The
    only addition is `with: persist-credentials: false` on checkout.
  - `ci.yml` `deploy` header (lines 68-84) → kept, except for the `needs` line.
  - `workflows.test.ts` helpers `section`/`jobsOf`/`expectUsesPinnedBySha` → used by the new `it`. No new helper.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Split into two jobs in the same `ci.yml` (`pages-build` uploads, `deploy` only deploys). This adds one CI job | Keep one job and delete any existing artifact before uploading (needs a script or third-party action, plus `actions: write`); upload with `overwrite`/a unique name (`deploy-pages` still finds 2 or needs a per-attempt name); a separate `workflow_run` workflow | Lean CI rule: the extra job is justified by a real failure (run 47635466200 left main red, and the documented one-re-run recovery could not work). It uses only stock actions with the existing pins and is the shape the deploy-pages README documents. It adds about 20 s of runner time and only on pushes to `main` | yes | brief (orchestrator relayed the fix shape); user review via story doc |
| D-2 | `pages-build` has no `permissions:` block, so it inherits the workflow's `contents: read`, and it checks out with `persist-credentials: false` | An explicit `permissions: contents: read` block | No write scope and no token left in `.git/config` during `npm ci`/build. Inheriting matches `deployed-smoke` and keeps the "only one `pages: write`" pin meaningful | no | n/a |

## 5. Design

### Files to create / modify
- `.github/workflows/ci.yml` — add `pages-build`; reduce `deploy` to the deploy-pages step; `deploy.needs` adds `pages-build`
- `tests/tooling/workflows.test.ts` — LOCKED (TASK-1.1, TASK-2.2): job list, deploy re-pin, new `it` (§10)
- `README.md` — CI and Deployment sections (exact text below)

### Components, interfaces and data
- `ci.yml` after the change. Job order: `checks`, `unit`, `e2e`, `pages-build`, `deploy`, `deployed-smoke`. Exact text
  for the two changed jobs (dry-run: this text passes every SPEC-01/02 regex and `prettier --check`):
  ```yaml
    pages-build:
      name: Build the Pages artifact
      needs: [checks, unit, e2e]
      if: github.event_name == 'push' && github.ref == 'refs/heads/main'
      runs-on: ubuntu-24.04
      timeout-minutes: 30
      steps:
        - name: Check out
          uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
          with:
            persist-credentials: false
        - name: Set up Node from .nvmrc
          uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
          with:
            node-version-file: .nvmrc
            cache: npm
        - name: Install dependencies
          run: npm ci
        - name: Build
          run: npm run build
        - name: Upload Pages artifact
          uses: actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5.0.0
          with:
            path: dist

    deploy:
      name: Deploy to GitHub Pages
      needs: [checks, unit, e2e, pages-build]
      if: github.event_name == 'push' && github.ref == 'refs/heads/main'
      runs-on: ubuntu-24.04
      timeout-minutes: 30
      permissions:
        contents: read
        pages: write
        id-token: write
      environment:
        name: github-pages
        url: ${{ steps.deployment.outputs.page_url }}
      concurrency:
        group: pages
        cancel-in-progress: false
      outputs:
        page_url: ${{ steps.deployment.outputs.page_url }}
      steps:
        - name: Deploy to GitHub Pages
          id: deployment
          uses: actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1
  ```
- `README.md` replacements (dry-run on a copy: all five `tests/readme.test.ts` strings are still present, "three
  parallel jobs" is absent, and `prettier --check` passes):
  - CI section, the last two lines become:
    ```
    push and pull request. Any failing job fails the run. On a push to `main`, three more jobs follow once
    all three pass: `pages-build`, `deploy` and `deployed-smoke` (see Deployment).
    ```
  - Deployment section, the paragraph from "only from a push to main…" to "…published site unchanged." becomes:
    ```
    only from a push to main whose checks pass: the `pages-build` job needs the lint and typecheck, unit
    and e2e jobs, builds the app and uploads `dist/` as the `github-pages` artifact. It has no Pages or
    OIDC permission. The `deploy` job then publishes that artifact and is the only job that can write to
    Pages. Then the `deployed-smoke` job opens the live site and checks that Home shows "LimitFlash".
    Runs for pull requests and other branches never deploy, and a failing check leaves the published site
    unchanged.

    If `deploy` fails after `pages-build` succeeded, for example with a Pages service error, use
    **Re-run failed jobs** on that run. It deploys the artifact that is already uploaded. Do not use
    **Re-run all jobs**: it uploads a second `github-pages` artifact and the deploy then fails. The
    artifact expires after one day; after that, push a new commit to `main` instead.
    ```
    The rest of the Deployment section (the `base` paragraph) is unchanged.

### Rules and algorithms
- Gating (unchanged in effect): `pages-build` runs only on a push to `main` after `checks`, `unit` and `e2e` succeed.
  `deploy` runs only after those three and `pages-build` succeed. `deployed-smoke` runs after `deploy`. For example:
  - A branch push or a PR: `pages-build`, `deploy` and `deployed-smoke` are all `skipped`.
  - A push to `main` with `unit` failing: all three are `skipped`.
- Re-run rule (AC#2): "Re-run failed jobs" re-runs the failed jobs and the jobs that depend on them. If `deploy` fails
  after `pages-build` succeeded, the re-run attempt runs `deploy` and `deployed-smoke` only. Neither job uploads, so
  the run still has exactly one `github-pages` artifact, which came from attempt 1 and is visible to the later attempt
  (evidence in §3), and deploy-pages finds exactly one.
- Upload invariant: `actions/upload-pages-artifact` occurs exactly once in `ci.yml`, inside `pages-build`. No other
  job contains it.
- Privilege invariant: `pages: write` and `id-token: write` occur exactly once each in `ci.yml`, both inside `deploy`.
  `deploy` contains no `run:` step and exactly one `uses:`, which is `actions/deploy-pages`.

### Error handling and configuration
- If `pages-build` fails (build or upload), `deploy` and `deployed-smoke` are skipped, the run is red, and the site is
  unchanged.
- If `deploy` fails, the run is red, and the recovery is "Re-run failed jobs" within one day (A-4).
- No new env vars, secrets or inputs.

## 6. Behaviour specification

### SPEC-01: The Pages artifact is built and uploaded once, by an unprivileged job
- Verifies: AC#1, AC#2
- Behaviour: Given `.github/workflows/ci.yml`, When the tooling test reads it, Then all of the following hold:
  - `pages-build` exists, with `needs: [checks, unit, e2e]` and
    `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`.
  - `pages-build` has no job `permissions:`, `environment:` or `concurrency:` key, and contains neither
    `pages: write` nor `id-token: write`.
  - Its checkout step is `uses: actions/checkout@<40-hex> # v…` followed by `with:` / `persist-credentials: false`.
  - It contains `run: npm run build` and `uses: actions/upload-pages-artifact@<40-hex> # v…` with `path: dist`.
  - It contains none of `always()`, `failure()`, `cancelled()`, `continue-on-error` or `LIMITFLASH_E2E_STUB_ROUTES`.
  - No job other than `pages-build` contains `upload-pages-artifact`, and the whole file has exactly one
    `actions/upload-pages-artifact@`.
- Verification: acceptance `tests/tooling/workflows.test.ts::ci.yml builds and uploads the Pages artifact once, in a job with no Pages or OIDC permission`

### SPEC-02: The deploy job only deploys, holds the Pages permissions and waits for the build
- Verifies: AC#1, AC#2
- Behaviour: Given `ci.yml`, When the tooling test reads it, Then:
  - the job ids are exactly `['checks','unit','e2e','pages-build','deploy','deployed-smoke']`, every job has
    `timeout-minutes: 30`, and the rest of `it` 1 holds as before
  - `deploy` has `needs: [checks, unit, e2e, pages-build]`, the same `if:` as before, and the job permissions
    `contents: read` / `pages: write` / `id-token: write`
  - `deploy` has the `id: deployment` + `actions/deploy-pages@<40-hex>` step, `name: github-pages`, and the
    `page_url` output
  - the actions `deploy` uses are exactly `['actions/deploy-pages']`, and it has no `run:` step. It contains neither
    `npm run build` nor `upload-pages-artifact`.
  - `pages: write` and `id-token: write` each occur exactly once in the file
  - `deployed-smoke` is unchanged: `needs: deploy`, the same container as `e2e`, the run line, and `DEPLOYED_URL`
  - the banned strings, the SHA pins and the top-level `contents: read` all still hold
- Verification: acceptance `tests/tooling/workflows.test.ts::ci.yml deploys to GitHub Pages only after all checks pass on a push to main` (plus `ci.yml runs lint+typecheck, unit with coverage and e2e as parallel 30-minute jobs`)

### SPEC-03: Tooling suite passes locally before the push
- Verifies: AC#1
- Behaviour: Given the changes, When `npm run test:tooling` runs, Then it exits 0 and the runner summary reads
  `Tests  20 passed (20)` (19 today plus the new `it`). The test file count is unchanged at 6.
- Verification: command `npm run test:tooling` → exit 0, "Tests  20 passed (20)"

### SPEC-04: Branch run skips all three Pages jobs (orchestrator-only, pre-merge)
- Verifies: AC#1
- Behaviour: Given the story branch `doit/TASK-1.14` pushed to GitHub, When its `CI` push run completes, Then the run
  conclusion is `success`, `checks`, `unit` and `e2e` are `success`, and `pages-build`, `deploy` and `deployed-smoke`
  each have conclusion `skipped`. The `Tooling` run for the same push is `success`. The orchestrator records both run
  ids in `doit/TASK-1.14/changes.md`.
- Verification: manual (orchestrator-only) `gh run list --workflow ci.yml --branch doit/TASK-1.14 --event push -L 1 --json databaseId,headSha,conclusion` then `gh run view <id> --json jobs --jq '.jobs[] | "\(.name)=\(.conclusion)"'` → "Build the Pages artifact=skipped", "Deploy to GitHub Pages=skipped", "Smoke test the deployed site=skipped", and the other three `success` (Judge verifies)

### SPEC-05: A re-run of a failed deploy finds one artifact (optional, post-merge, only on a real failure)
- Verifies: AC#2
- Behaviour: Given a `main` CI run on the new shape whose `deploy` failed after `pages-build` succeeded, When the
  orchestrator uses "Re-run failed jobs" (`gh run rerun <id> --failed`), Then the new attempt does not re-run
  `pages-build`, the run has exactly one artifact named `github-pages`, and `deploy` gets past artifact lookup.
  Nobody forces a failure to produce this (A-3), so this item is **optional**: if no real deploy failure happens, it
  is recorded as "not exercised". AC#2 then rests on SPEC-01/SPEC-02 together with GitHub's re-run semantics (§5).
- Verification: manual (orchestrator-only, optional, post-merge) `gh api repos/gregswhiteaz/limitflash/actions/runs/<id>/artifacts --jq '[.artifacts[] | select(.name == "github-pages")] | length'` → `1`; `gh run view <id> --attempt 2 --json jobs --jq '.jobs[].name'` does not list "Build the Pages artifact"

### SPEC-06: README describes the split and the recovery, and keeps the locked README strings
- Verifies: AC#2
- Behaviour: Given `README.md`, When it is read, Then:
  - it contains `` `pages-build` `` (3 times), `**Re-run failed jobs**` and `Do not use`
  - it does not contain `three parallel jobs`
  - the locked `tests/readme.test.ts` "README states the public site URL and when it deploys" still passes, unchanged
- Verification: command `grep -c -F '**Re-run failed jobs**' README.md` → `1`; `grep -c -F '`pages-build`' README.md` → `3`; `npx vitest run tests/readme.test.ts` → exit 0

### SPEC-07: Nothing else regresses
- Verifies: AC#1
- Behaviour: Given the changes, When the normal checks run, Then `npm run lint` (ESLint and `prettier --check`, which
  covers `ci.yml` and `README.md`), `npm run typecheck` and `npm test` all exit 0, with the same test counts as on the
  base commit. No product code changes, so `npm run e2e` is unaffected and the branch CI's `e2e` job (SPEC-04) is the
  evidence for it.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-08: After merge, main deploys and the live site answers (orchestrator-only, post-merge, judge round 2)
- Verifies: AC#3
- Behaviour: Given the branch merged to `main`, When the `CI` run for the merge commit completes, Then:
  - the run conclusion is `success`, and all six jobs are `success`: `checks`, `unit`, `e2e`, `pages-build`,
    `deploy` and `deployed-smoke`
  - the run has exactly one `github-pages` artifact
  - `https://gregswhiteaz.github.io/limitflash/` returns HTTP 200, with HTML that references `/limitflash/assets/`

  The orchestrator records the run id and the merge SHA in `doit/TASK-1.14/changes.md`. This is the only proof of
  AC#3. The judge cannot check it on the branch, so as with TASK-2.2 SPEC-11, judge round 1 expects it to be pending
  and judge round 2 runs after the merge with this evidence. This run also returns main to green.
- Verification: manual (orchestrator-only, post-merge) `gh run list --workflow ci.yml --branch main --event push -L 1 --json databaseId,headSha,conclusion` → headSha = merge SHA, conclusion `success`; `gh run view <id> --json jobs --jq '.jobs[] | "\(.name)=\(.conclusion)"'` → all six `success`; `curl -sS -o /dev/null -w '%{http_code}' https://gregswhiteaz.github.io/limitflash/` → `200`; `curl -fsS https://gregswhiteaz.github.io/limitflash/ | grep -c '/limitflash/assets/'` ≥ 1

## 7. Edge cases
- Branch push or PR: all three Pages jobs are skipped (SPEC-01/02 shape, SPEC-04 live).
- A check job fails on `main`: `pages-build` is skipped, so `deploy` is skipped too, and the site is unchanged.
- `pages-build` fails: `deploy` is skipped, and "Re-run failed jobs" re-runs `pages-build`. The upload in the failed
  attempt either never happened or failed, so the re-run uploads the only good copy. If an upload *succeeded* but a
  later step in `pages-build` failed, that would duplicate the artifact, but upload is the last step, so this
  cannot occur.
- `deploy` fails, then "Re-run failed jobs" is used: one artifact, so the deploy can succeed (SPEC-05, §5 re-run rule).
- `deploy` fails, then "Re-run all jobs" is used: `pages-build` uploads a second artifact and deploy fails as before.
  The README warns against this (SPEC-06). No code guard, because it is out of scope.
- A re-run more than a day later: the artifact has expired (retention 1 day). The README says to push a new commit
  (A-4).
- Two quick pushes to `main`: `concurrency: pages` (no cancel) on `deploy` still queues the deploys. Each run has its
  own artifact, and deploy-pages reads the current run's artifact.
- `deployed-smoke` still reads `needs.deploy.outputs.page_url`, and `deploy` still sets it, so the smoke is
  unaffected.

## 8. Security considerations
- Least privilege improves:
  - `npm ci` and `npm run build`, which run third-party package code, now run in `pages-build`. That job inherits only
    `contents: read`.
  - With `persist-credentials: false`, checkout does not leave the `GITHUB_TOKEN` in `.git/config` for that code.
  - `deploy` runs no repository code and no npm packages, only the SHA-pinned first-party `actions/deploy-pages`.
    It alone holds `pages: write` and `id-token: write` (SPEC-02).
- Artifact trust: the artifact `deploy` publishes is produced by `pages-build` of the same run, which is gated on
  `main` pushes. PR and fork runs never reach either job (the `if:`).
- Secrets: none. New dependencies: none; all pins are reused. Injection: no new expressions take user input.
  Randomness: N/A.

## 9. Non-functional
- Every job keeps `timeout-minutes: 30` (SPEC-02).
- CI cost: only `main` pushes add one job. That adds about 20 s of runner time (one more job start, and the
  deploy job no longer checks out or installs). Branch and PR runs are unchanged, since the new job is skipped. No
  test is added to `npm test` or `npm run e2e`. One `it` is added to the path-gated tooling suite and takes about
  1 ms.

## 10. Test plan
- Test command: `npm test && npm run test:tooling`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — CI-only change. On the branch, run `npm run test:tooling` before pushing. Live behaviour is
  observed in the GitHub Actions run (SPEC-04, SPEC-08).
- New tests (path → SPEC ids):
  - `tests/tooling/workflows.test.ts`, new `it` "ci.yml builds and uploads the Pages artifact once, in a job with no
    Pages or OIDC permission" → SPEC-01
  - `tests/tooling/workflows.test.ts`, the updated `it` 1 and `it` 2 → SPEC-02
- Expected counts (from runner summaries, never `vitest list`):
  - tooling 19 → 20, in 6 files
  - unit/`npm test` unchanged from base
  - e2e unchanged and not touched
- Locked file to unlock (**orchestrator-only**, before launching the builder): `tests/tooling/workflows.test.ts`,
  locked under both TASK-1.1 and TASK-2.2. Unlock it under both owners with the reason "TASK-1.14 splits deploy into
  pages-build + deploy (spec D-1); re-pin strengthen-only, keep check count".
  - Locked snapshot: 51 asserts (`doit/TASK-2.2/state.json:150-153`). The assert count must not fall, and the edits
    add asserts.
  - Edits, all strengthen-only:
    - `it` 1, line 70: the job list becomes `['checks', 'unit', 'e2e', 'pages-build', 'deploy', 'deployed-smoke']`.
      Nothing else in `it` 1 changes.
    - `it` 2, line 119: the needs regex becomes `/^ {4}needs: \[checks, unit, e2e, pages-build\]$/m`.
    - `it` 2, lines 126-132: the two positive build/upload assertions on `deploy` become negatives on `deploy`.
      `expect(deploy).not.toContain('npm run build')` and `expect(deploy).not.toContain('upload-pages-artifact')`
      are added, together with
      `expect([...deploy.matchAll(/uses: ([\w-]+\/[\w.-]+)@/g)].map((m) => m[1])).toEqual(['actions/deploy-pages'])`
      and `expect(deploy).not.toMatch(/^ {8}run:/m)`. The positive versions move into the new `it` against
      `pages-build`. The deploy-pages, `github-pages`, `page_url`, banned-string, permission-count and
      `deployed-smoke` assertions stay as they are. The title of `it` 2 is unchanged, because TASK-2.2 SPEC-01 cites it.
    - A new `it` after `it` 2, using `jobsOf(ci).get('pages-build')`, holds the SPEC-01 assertions. Dry-run regexes
      that pass on the new `ci.yml` and fail on the current one:
      - `/^ {4}needs: \[checks, unit, e2e\]$/m`
      - `/^ {4}if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'$/m`
      - not `/^ {4}(permissions|environment|concurrency):/m`, and not `/pages: write|id-token: write/`
      - `/^ {8}uses: actions\/checkout@[0-9a-f]{40} # v\S+\n {8}with:\n {10}persist-credentials: false$/m`
      - `/^ {8}run: npm run build$/m`
      - `/^ {8}uses: actions\/upload-pages-artifact@[0-9a-f]{40} # v\S+\n {8}with:\n {10}path: dist$/m`
      - for every other job id, the text does not contain `upload-pages-artifact`
      - `[...ci.matchAll(/actions\/upload-pages-artifact@/g)]` has length 1
      - the banned loop over `always()`, `failure()`, `cancelled()`, `continue-on-error` and
        `LIMITFLASH_E2E_STUB_ROUTES`
  - The builder must not touch any other locked file, including `tests/readme.test.ts`.
- Judge end-to-end scenario (branch):
  1. `npm run test:tooling` → `Tests  20 passed (20)`.
  2. Read `ci.yml` and confirm that `deploy` has a single step.
  3. Run the SPEC-06 greps.
  4. Check the SPEC-04 branch run that the orchestrator recorded.

  SPEC-08 (and the optional SPEC-05) are post-merge and orchestrator-only. SPEC-08 is judged in round 2.

## 11. Open questions
- (none)

## 12. Clarifications log
See `doit/TASK-1.14/qa.md`.
