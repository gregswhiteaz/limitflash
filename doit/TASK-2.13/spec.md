# Spec: TASK-2.13 — Use every screen with assistive technology

Status: READY (approved 2026-12-08)
Task: TASK-2.13 · Parent/epic: TASK-2 · Requirements: REQ-046.1 (REQ-046) · Dream: limit-flash

## 1. Summary
Most of this already exists. The shared layout sweep runs axe on every one of its ~95 hand-registered states, in
every project, and that includes the storage error states and the update notice. What is missing is a scan driven
by the route table: nothing scans Home plus each `ROUTES` screen automatically. This story mirrors TASK-2.12. It
adds a route-driven axe helper, proves it on the real `ROUTES` and on stub route tables, and adds a guard so the E02
storage and update states can't silently leave the sweep.

## 2. Scope
- In scope:
  - `e2e/support/layout.ts`: extract the per-screen loop of `expectTouchTargetsOnScreens` into a generic
    `checkScreens`. Behaviour and messages stay the same.
  - `e2e/support/axe.ts`: `expectNoAxeViolations` returns the ids of the rules that passed. New
    `expectNoAxeViolationsOnScreens`.
  - `e2e/layout-sweep.spec.ts` (LOCKED; additive only, D-3): one spec-local `appVisit`, four new tests (§6), and
    one header comment line.
  - `README.md`: the "Screens and the layout sweep" sentence also names the axe scan.
- Not doing:
  - No new e2e file (Lean CI).
  - No change to any existing `SWEEP_STATES` entry, probe, test or assertion.
  - No change to axe's rule set or to the axe message format.
  - No re-run of the E02 storage and update states inside the route test (A-1).
  - No app, CSS or `src/` change. A local probe on 2026-12-07 found zero violations on Home and all 7 routes in
    Chromium and WebKit at 375 × 667, so no fix is expected.
- Scope budget: files=4, lines=190   (axe.ts ~35, layout.ts ~20, layout-sweep.spec.ts ~130, README ~3)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The E02 states ("Progress couldn't be loaded", "Reset progress confirmation", "Home, progress won't be saved", "Basic drill graded, progress won't be saved", "Home, Update available") count as scanned in the all-screen run through the `SWEEP_STATES` loop. That loop runs axe on each of them in the same CI run and in the same Chromium and WebKit projects (`layout-sweep.spec.ts:2833-2851`). A guard test fails if any of them is removed. | yes | Their `open` steps seed unreadable IndexedDB data or add an init script that hides IndexedDB (`e2e/support/storage-faults.ts:6-10`). Neither can be undone on a shared page, so re-opening them one after another in the route test would break the states that follow. | Re-open them in the route test, each in a fresh browser context (more fragile, duplicates scans). |
| A-2 | The route-driven scan, the stub tests and the guard run only in `chromium-375x667` and `webkit-375x667` (`skipOutsideProbeProjects`, `:2854-2859`). | yes | AC#1 names Chromium and WebKit, which these two projects cover. Lean CI. | Run at every sweep viewport. |
| A-3 | Real screens open as in TASK-2.12 A-3: `about:blank`, then a full load of `<app URL><href>`, then wait for the first `#app-root h1`. Home is first, then `ROUTES` in table order (`routeScreens`). | yes | Same race avoidance as TASK-2.12. | Hash-only navigation. |
| A-4 | Proof that a stub screen "is scanned" is the list of axe rules that passed on it. The stub with a link reports `link-name` and the stub without one does not, so each screen's own DOM was scanned. | yes | A visit log alone would not show axe ran on that content. | Count of passed rules only. |

## 3. Current system
- AC mapping to existing code:
  - Axe helper: `e2e/support/axe.ts:8-17` `expectNoAxeViolations(page)` runs axe's default rules and throws
    `axe: <n> violation(s)` followed by one `- <id> (<impact>): <help> — <target>` line per violation. It names
    the rule but not the screen.
  - Sweep loop: `e2e/layout-sweep.spec.ts:2832-2851` runs origin, axe (prefixing `axe on <state name>:`), touch,
    scroll and fit checks for each `SWEEP_STATES` entry, in all 6 projects (`playwright.config.ts:3,27-34`).
  - Storage error states are already registered: "Progress couldn't be loaded" (`:699`), "Reset progress
    confirmation" (`:711`), "Home, progress won't be saved" (`:723`), "Basic drill graded, progress won't be
    saved" (`:733`). These are the messages in `src/ui/StorageGate.tsx:84-120`.
  - Update notice: "Home, Update available" (`:1383-1416`, TASK-2.10).
  - Hand-written states also exist for every route, but none is derived from `ROUTES`, so a new route is not
    scanned unless someone adds a state by hand. **This is the gap for AC#1 and AC#3.**
  - There is no axe probe with a violation on a route-table screen. **This is the gap for AC#2.**
- TASK-2.12 pattern to mirror:
  - `e2e/support/layout.ts:105-148`: `SweepScreen`, `MeasuredScreen`, `routeScreens(routes)` (Home, then table
    order) and `expectTouchTargetsOnScreens(page, screens, visit)`. The last one keeps going after a failure and
    throws one error at the end.
  - `e2e/layout-sweep.spec.ts:2980-3002`: the real-route touch test with an inline visit callback.
    `:3004-3021`: `stubRoute(label, path, order, html)` and `stubVisit(table, visited)`. `:3026-3087`: the stub
    tests. `:3089-3104`: the registry guard.
- Route table: `src/ui/routes.ts:21-29` (7 entries). `HOME_HREF` is at `:31`.
- Stub rendering: `e2e/support/home-fixture.ts:10-23`. It gives a page with `lang="en"`, a `<title>` and
  `<main id="app-root">`, so a stub only needs an `h1` to be axe-clean.
- Tests: `npm run e2e` (Playwright), `npm test` (Vitest with coverage), `npm run lint` (eslint plus
  `prettier --check`), `npm run typecheck`.
- Existing code to reuse:
  - `e2e/support/axe.ts::expectNoAxeViolations` → the only axe call. No second AxeBuilder.
  - `e2e/support/layout.ts::routeScreens`, `SweepScreen`, and the `expectTouchTargetsOnScreens` loop.
  - `layout-sweep.spec.ts::stubRoute`, `stubVisit`, `skipOutsideProbeProjects`, `SWEEP_STATES`.
  - `layout.ts::recordRequestOrigins`, `expectOnlyOrigin` → origin check in the real-route test.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Move the shared "visit each screen, check it, collect failures" loop into `checkScreens` in `layout.ts`. Both `expectTouchTargetsOnScreens` and the new axe helper call it. | Copy the loop into axe.ts | One loop. Avoids a duplicate-code finding. | no | n/a |
| D-2 | All new tests go in the existing sweep file. | A new `a11y.spec.ts` | Lean CI: one shared sweep. | no | n/a |
| D-3 | Edits to the locked `e2e/layout-sweep.spec.ts` are additive only: new function, new tests, one comment line. Unlock under its owners (TASK-10.1, 2.1, 2.10, 2.12, 2.17, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 4.1, 4.4, 5.8, 6.1, 6.14, 6.2, 6.3, 6.5, 6.6, 7.12, 8.2, 8.3, 8.4) and under TASK-2.13. | — | Same practice as TASK-2.12 D-4. No re-pin. | no | n/a |

## 5. Design

### Files to create / modify
- `e2e/support/layout.ts` — new exported `checkScreens`. `expectTouchTargetsOnScreens` is rebuilt on top of it.
- `e2e/support/axe.ts` — `expectNoAxeViolations` returns the passed rule ids. New `ScannedScreen` and
  `expectNoAxeViolationsOnScreens`.
- `e2e/layout-sweep.spec.ts` — `appVisit`, four tests, header comment line.
- `README.md` — the sweep sentence names axe.

### Components, interfaces and data
`e2e/support/layout.ts`:
```ts
/**
 * For each screen in order: await visit(page, screen); on throw record `Could not open <label> (<href>): <msg>`
 * and continue. Then result = await check(page, `${label} (${href})`); on throw record the error message and
 * continue. Throws one Error with all recorded messages joined by '\n' if any; else returns results in order.
 */
export async function checkScreens<R>(
  page: Page,
  screens: readonly SweepScreen[],
  visit: (page: Page, screen: SweepScreen) => Promise<void>,
  check: (page: Page, label: string) => Promise<R>,
): Promise<(SweepScreen & { readonly result: R })[]>;
```
`expectTouchTargetsOnScreens` keeps its signature and messages. It becomes
`checkScreens(page, screens, visit, expectTouchTargets)` mapped to `{ label, href, targets: result }`.

`e2e/support/axe.ts`:
```ts
/** Unchanged message; now returns the ids of the rules that passed (axe `passes`), in axe's order. */
export async function expectNoAxeViolations(page: Page): Promise<string[]>;

export interface ScannedScreen extends SweepScreen { readonly passedRules: readonly string[] }

/** checkScreens with check = expectNoAxeViolations, each failure re-thrown as `axe on <label> (<href>):\n<msg>`. */
export async function expectNoAxeViolationsOnScreens(
  page: Page,
  screens: readonly SweepScreen[],
  visit: (page: Page, screen: SweepScreen) => Promise<void>,
): Promise<ScannedScreen[]>;
```
Existing callers of `expectNoAxeViolations` (smoke and sweep) ignore the return value, so they are unchanged.

### Rules and algorithms
- `appVisit(appUrl, visited)` (spec-local) returns `(page, screen) => { visited.push(href); goto('about:blank');
  goto(new URL(href, appUrl).href); expect(page.locator('#app-root h1').first()).toBeVisible() }`. `appUrl` is
  `page.url()` after `page.goto('/')`. The existing TASK-2.12 test keeps its own inline callback (D-3).
- Stub screens use the existing `stubRoute` and `stubVisit`:
  - "Bad stub" `/bad` order 1: `<h1>Bad stub</h1><button type="button" style="width:44px;height:44px;padding:0"></button>`.
    The button has no name, so the only violation is `button-name`.
  - "Stub A" `/stub-a` order 2: `<h1>Stub A</h1><button type="button" style="width:44px;height:44px;padding:0">A</button>`.
  - "Stub B" `/stub-b` order 1: `<h1>Stub B</h1><a href="#/" style="display:block;width:48px;height:48px">B</a>`.
- Worked example (AC#2): the table is [Bad stub], so the screens are `#/` and `#/bad`. Home passes. Bad stub throws
  `axe on Bad stub (#/bad):\naxe: 1 violation(s)\n- button-name (critical): …`.
- E02 guard names: `["Progress couldn't be loaded", 'Reset progress confirmation', "Home, progress won't be
  saved", "Basic drill graded, progress won't be saved", 'Home, Update available']`.

### Error handling and configuration
- A visit failure is reported as `Could not open <label> (<href>): …`, the same as TASK-2.12.
- There are no new settings.

## 6. Behaviour specification

### SPEC-01: Home and every ROUTES screen have zero axe violations in Chromium and WebKit
- Verifies: AC#1, DoD#1, DoD#4, DoD#6
- Behaviour: Given the real app and `ROUTES`, When the route-driven axe scan runs in `chromium-375x667` and
  `webkit-375x667`, Then `expectNoAxeViolationsOnScreens` resolves for `routeScreens(ROUTES)`. The visited hrefs
  equal `routeScreens(ROUTES).map(s => s.href)` (today `['#/', '#/learn', '#/basic', '#/advanced', '#/focus',
  '#/chart', '#/progress', '#/settings']`, derived, not hard-coded). Every result has `passedRules.length >= 1`,
  and every recorded request is to the page's origin (`expectOnlyOrigin`).
- Verification: acceptance `e2e/layout-sweep.spec.ts::axe: Home and every route-table screen report zero violations`

### SPEC-02: The storage error messages and the update notice stay in the axe-scanned sweep
- Verifies: AC#1
- Behaviour: Given `SWEEP_STATES`, When the guard runs, Then all five E02 names (§5) are present. Any missing name
  appears in the failure message. Each of those states runs `expectNoAxeViolations` through the `SWEEP_STATES`
  loop in the same run and the same two browsers (A-1).
- Verification: acceptance `e2e/layout-sweep.spec.ts::the storage error and update notice states are registered in the axe-scanned sweep`

### SPEC-03: A stub screen with one violation fails the scan and names the screen and the rule
- Verifies: AC#2
- Behaviour: Given the test route table `[Bad stub (/bad)]`, When `expectNoAxeViolationsOnScreens(page,
  routeScreens(table), stubVisit(table, visited))` runs, Then it rejects. The message contains
  `axe on Bad stub (#/bad):`, `axe: 1 violation(s)` and `- button-name (`, and does not contain `axe on Home`.
  `visited` equals `['#/', '#/bad']`.
- Verification: acceptance `e2e/layout-sweep.spec.ts::axe route scan fails on a stub screen with a violation and names the screen and the rule`

### SPEC-04: A stub screen in a test route table is scanned with no change to the scan
- Verifies: AC#3
- Behaviour: Given the test route table `[Stub A (/stub-a, order 2), Stub B (/stub-b, order 1)]`, When the same
  `routeScreens` and `expectNoAxeViolationsOnScreens` used by SPEC-01 run, Then the call resolves. Hrefs are
  `['#/', '#/stub-a', '#/stub-b']` and labels are `['Home', 'Stub A', 'Stub B']`, in table order, not `order`.
  Stub A's `passedRules` contains `button-name` and not `link-name`. Stub B's contains `link-name`. `visited`
  equals the hrefs.
- Verification: acceptance `e2e/layout-sweep.spec.ts::axe route scan scans every screen in a stub route table`

### SPEC-05: The touch-target route check is unchanged by the refactor
- Verifies: DoD#1, DoD#8
- Behaviour: Given `expectTouchTargetsOnScreens` now built on `checkScreens`, When the existing TASK-2.12 tests run
  unchanged (`layout-sweep.spec.ts:2980`, `:3026`, `:3055`), Then they pass with the same messages.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667 --project=webkit-375x667 -g "touch"`

### SPEC-06: Gates, coverage and sweep stay green
- Verifies: DoD#1, DoD#2, DoD#3, DoD#5
- Behaviour: Given the change, When lint, typecheck, unit tests with coverage and the full e2e suite run, Then
  each exits 0 with zero warnings. Coverage is unchanged because there is no `src/` change. No screen or state is
  new or changed, so no new `SWEEP_STATES` entry is needed (DoD#5).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-07: README says route screens are axe-scanned automatically
- Verifies: DoD#7
- Behaviour: Given README "Screens and the layout sweep", Then it says the sweep opens Home and every `ROUTES`
  screen at 375 × 667 in Chromium and WebKit and checks that axe reports zero violations as well as the 44 × 44
  target size, so a new `ROUTES` line is covered without editing the sweep.
- Verification: command `grep -n "every \`ROUTES\` screen" README.md && grep -n "axe reports zero violations" README.md`

## 7. Edge cases
- A route screen that fails to load or has no h1: reported as `Could not open …`, naming the screen (§5).
- Several failing screens: all are listed in one error (`checkScreens`). SPEC-03's visit log shows the run
  continues past Home.
- A removed E02 state: the SPEC-02 guard fails and names it.
- Duplicate routes: N/A. `routeTableErrors` (`src/ui/routes.ts:61-91`) rejects them. An empty table would scan
  Home only. That can't happen in the app, because all seven activities are registered.

## 8. Security considerations
Test-only code. No new input, storage, network or dependency (`@axe-core/playwright` is already used). Stub pages
are static `setContent` HTML. SPEC-01 asserts no request goes to another origin. N/A otherwise.

## 9. Non-functional
- CI cost: 4 new tests in 2 projects. That is 8 page loads plus 8 axe runs for the real routes, and 5 `setContent`
  scans for the stubs. Target: under +20 s of e2e wall time.

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667 --project=webkit-375x667 -g "axe"`
- New tests (all in `e2e/layout-sweep.spec.ts`): real routes → SPEC-01; E02 guard → SPEC-02; violating stub →
  SPEC-03; stub table → SPEC-04.
- Judge scenario: run the Run command and see the four axe tests pass in both browsers. Then temporarily add an
  empty `<button type="button"></button>` under the Settings `<h1>` (`src/ui/Settings.tsx:10`). Run again and see the route test fail naming `Settings (#/settings)` and an axe rule id. Revert afterwards.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-2.13/qa.md`.

### Locked-test edits
`e2e/layout-sweep.spec.ts` is additive only (D-3). There is no re-pin, and no existing assertion changes.
