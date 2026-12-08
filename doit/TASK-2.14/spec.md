# Spec: TASK-2.14 — Read how to set up and install LimitFlash

Status: READY (approved 2026-12-08)
Task: TASK-2.14 · Parent/epic: TASK-2 · Requirements: REQ-054.1, REQ-054.2 · Dream: limit-flash

## 1. Summary
Add an all-rights-reserved `LICENSE` file to the public repository, and add a short "Install the app"
section near the top of `README.md` with the Mac (Chrome, Safari) and iPhone (Safari) steps. A new
cheap docs test in the normal unit suite checks the LICENSE wording and the install steps. It also
reads `package.json` `scripts` and fails when a script is not listed in the README. Most of the README
content already exists; this story fills the remaining gaps and adds tests that can actually fail.

## 2. Scope
- In scope:
  - `LICENSE` (new): the wording approved in Q-1.
  - `README.md`: a new `## Install the app` section directly after `## Setup` (after README.md:13).
  - `tests/docs.acceptance.test.ts` (new, acceptance): LICENSE, the install section, and scripts vs README.
  - `package.json` and the root entry of `package-lock.json`: `"license"` field only if Q-2 approves it.
- Not doing:
  - No change to `tests/readme.test.ts`. It is locked by TASK-2.2 (`doit/TASK-2.2/state.json`
    `locked_tests`), so the new checks go in a new file and no locked test is re-pinned.
  - No change to `src/`, `e2e/`, `index.html`, configs or workflows. No screen, control or request changes.
  - No rewrite of the existing developer paragraph about installs under Deployment (README.md:478-485).
  - No CONTRIBUTING, badges, screenshots or other README restructuring.
- Scope budget: files=5, lines=90

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The install steps go in a new `## Install the app` section right after `## Setup`. The Deployment paragraph at README.md:482-485 stays as it is | yes | A learner finds it on the first screen. The Deployment text is the developer view and TASK-2.3's checks grep it | Move the sentence out of Deployment (more churn, two stories' text touched) |
| A-2 | A script counts as listed when the README contains it in backticks: `` `npm test` `` for `test`, `` `npm run <name>` `` otherwise | yes | Matches the table at README.md:19-31. Backticks stop `npm run e2e` from matching inside `npm run e2e:slow` | Plain substring (false passes); parsing the Markdown table (more code) |
| A-3 | The new test is one file under `tests/` named `*.acceptance.test.ts`, as `tests/privacy/privacy-build.acceptance.test.ts` is | yes | It runs in the normal `npm test` group (vite.config.ts:23-26), reads three small files and takes milliseconds | Split into three files |

## 3. Current system
- AC#1 (LICENSE): no `LICENSE` file exists (repo root listing). `package.json:3` already has
  `"private": true`; there is no `"license"` field. The repo is public at
  `https://github.com/gregswhiteaz/limitflash` (git remote). Every commit's author name is `GS White`.
- AC#2 (setup and install): setup steps exist at README.md:5-13 (`.nvmrc`, `npm ci`,
  `npx playwright install chromium webkit`). The install steps exist only inside the Deployment
  section, README.md:482-484: "On macOS, install the deployed site with Chrome's Install (address bar,
  or ⋮ > Cast, save and share > Install page as app) or with Safari's File > Add to Dock; on iOS, use
  Safari's Share > Add to Home Screen." No test checks them. Gap: a learner-facing section and a test.
- AC#3 (every npm command): the README table at README.md:19-31 lists all 11 scripts in
  `package.json:9-21`, including `npm run preview`. But `tests/readme.test.ts:6-22` is a hard-coded
  list that omits `npm run preview` and never reads `package.json`, so a new script would not fail it.
  Gap: a test that reads `package.json` `scripts`.
- Tests: Vitest, normal group includes `tests/**/*.test.{ts,tsx}` minus `tests/tooling/**` and
  `*.slow.test.*` (vite.config.ts:23-26). Prettier formats `README.md` and `.ts` files; `LICENSE` has
  no extension, so Prettier skips it.
- Existing code to reuse:
  - `tests/readme.test.ts:5` → the `readFileSync(new URL('../README.md', import.meta.url), 'utf8')`
    pattern for reading repo files.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | New checks go in a new test file; `tests/readme.test.ts` is not touched | Extend the locked file (needs TASK-2.2's lock re-pinned) | No re-pin, no assertion dropped | no | n/a |
| D-2 | LICENSE wording | see Q-1 | Legal, user-visible, public repo | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-3 | `package.json` `"license"` field | see Q-2 | Package metadata | yes | Approved by Q-2 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `LICENSE` — all-rights-reserved notice (new)
- `README.md` — `## Install the app` section after `## Setup`
- `tests/docs.acceptance.test.ts` — LICENSE, install section, scripts vs README (new)
- `package.json` — `"license": "UNLICENSED"` only if Q-2 approves it
- `package-lock.json` — the same field in `packages[""]` only if Q-2 approves it

### Components, interfaces and data
- `LICENSE` (recommended text, pending Q-1). Plain text, lines wrapped at 80 columns:
  ```
  Copyright (c) 2026 GS White. All rights reserved.

  This repository is public so that its source can be read. No licence is granted
  to use, copy, modify, merge, publish, distribute, sublicense or sell any part of
  it, in whole or in part, without the prior written permission of the copyright
  holder. Public visibility on GitHub gives only the rights in GitHub's Terms of
  Service to view and fork the repository on GitHub.
  ```
- README section, placed between README.md:13 and `## Commands`:
  ```
  ## Install the app

  Open https://gregswhiteaz.github.io/limitflash/ (keep the trailing slash), then:

  - **Mac, Chrome:** click Install in the address bar, or choose ⋮ > Cast, save and share > Install
    page as app.
  - **Mac, Safari:** choose File > Add to Dock.
  - **iPhone, Safari:** tap Share > Add to Home Screen.

  The app then opens in its own window and works offline after the first visit.
  ```
  The menu paths are copied from README.md:482-484; the offline claim from README.md:497-499.
- `tests/docs.acceptance.test.ts`:
  - `function listedCommand(name: string): string` → `` `npm test` `` for `test`, else `` `npm run ${name}` ``.
  - `function missingCommands(scripts: Record<string, string>, readme: string): string[]` → the
    `listedCommand` values not found in `readme`, in `scripts` key order.

### Rules and algorithms
- Install section = README text from the line `## Install the app` up to the next line starting `## `.
- Example: `missingCommands({ test: 'x', 'e2e:slow': 'y', e2e: 'z' }, 'Run `npm test` and `npm run e2e:slow`.')`
  returns `` ['`npm run e2e`'] ``.

### Error handling and configuration
- N/A: the test fails with Vitest's normal diff, which names the missing strings.

## 6. Behaviour specification

### SPEC-01: LICENSE reserves all rights and grants no licence
- Verifies: AC#1, DoD#1
- Behaviour: Given the repository root, When `LICENSE` is read, Then its first line is
  `Copyright (c) 2026 GS White. All rights reserved.` (holder per Q-1), and it contains
  `No licence is granted`, and it contains no `@` (no email address).
- Verification: acceptance `tests/docs.acceptance.test.ts::LICENSE reserves all rights and grants no licence`

### SPEC-02: README has setup and the Mac and iPhone install steps
- Verifies: AC#2, DoD#1, DoD#7
- Behaviour: Given `README.md`, When it is read, Then it has a `## Setup` section containing `npm ci`,
  and a `## Install the app` section that appears before `## Commands` and contains
  `https://gregswhiteaz.github.io/limitflash/`, `Mac, Chrome`, `Install`, `Mac, Safari`,
  `File > Add to Dock`, `iPhone, Safari` and `Share > Add to Home Screen`.
- Verification: acceptance `tests/docs.acceptance.test.ts::README has setup and the Mac and iPhone install steps`

### SPEC-03: every package.json script is listed in the README
- Verifies: AC#3, DoD#1
- Behaviour: Given the `scripts` in `package.json` (11 today), When they are compared with `README.md`,
  Then `missingCommands` returns `[]`.
- Verification: acceptance `tests/docs.acceptance.test.ts::every package.json script is listed in the README`

### SPEC-04: the script check fails for an unlisted script
- Verifies: AC#3
- Behaviour: Given scripts `{ test, e2e, 'e2e:slow' }` and a README text listing only `` `npm test` `` and
  `` `npm run e2e:slow` ``, When `missingCommands` runs, Then it returns `` ['`npm run e2e`'] ``.
- Verification: acceptance `tests/docs.acceptance.test.ts::the script check names a script missing from the README`

### SPEC-05: gates stay green
- Verifies: DoD#2, DoD#3
- Behaviour: Given the change, When lint, typecheck and `npm test` run, Then all exit 0 with zero
  warnings and the coverage thresholds (90% `src/core/`, 70% overall) still pass.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-06: no screen, control or request changes
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the branch, When its diff from the base commit is listed, Then no file under `src/`,
  `e2e/` or `tools/`, and not `index.html`, changed, so there is no new screen, control or
  cross-origin request to scan.
- Verification: command `git diff --name-only 1205ef1 -- src e2e tools index.html` prints nothing

## 7. Edge cases
- Script name that prefixes another (`e2e` vs `e2e:slow`): SPEC-04.
- New script added later without README text: SPEC-03 fails.
- Install section missing or moved below Commands: SPEC-02.
- Invalid input, concurrency, permissions, dependency failure: N/A, static files read by a test.

## 8. Security considerations
- No email address in LICENSE (SPEC-01). No new dependency, no runtime code, no new request (SPEC-06).
- Trust boundaries, auth, secrets, injection, randomness: N/A.

## 9. Non-functional
- The new test reads three small files and runs in well under 100 ms in `npm test`.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — documentation only; read `LICENSE` and `README.md`
- New tests: `tests/docs.acceptance.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04.
- Judge scenario: open `README.md` and follow "Install the app" as a learner; open `LICENSE`; add a
  throwaway script to `package.json`, run `npx vitest run tests/docs.acceptance.test.ts`, see it fail
  naming the script, then revert.

## 11. Open questions
None — Q-1 and Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-2.14/qa.md`.
