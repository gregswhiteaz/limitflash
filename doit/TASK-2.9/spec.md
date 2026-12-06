# Spec: TASK-2.9 — Choose any shipped activity from Home

Status: READY (approved 2026-12-06)
Task: TASK-2.9 · Parent/epic: TASK-2 · Requirements: REQ-010.1, REQ-046.1, REQ-046.4, REQ-047.2, REQ-049.1 · Dream: limit-flash

## 1. Summary
Home already lists one entry per `ROUTES` entry, sorted by `order` (TASK-2.1). This story ties the route table to
the seven REQ-010.1 activities. A catalogue `ACTIVITIES` holds the seven ids and labels in REQ-010.1 order, and
`routeTableErrors` rejects any registration that is not one of them or that disagrees with the catalogue. A test
runs it on the production table. A seven-stub route table, used only by tests, shows that Home lists any subset in
the right order, that every entry opens its screen and returns to Home, and that the seven-entry Home passes the
shared layout sweep (axe, widths, touch targets, entries not cut off) in Chromium and WebKit. The stubs never reach
the production bundle.

## 2. Scope
- In scope:
  - `src/ui/routes.ts`: `ACTIVITIES` (the seven REQ-010.1 activities, in order) and `routeTableErrors(routes)`.
    `RouteEntry`, `ROUTES` (still only Basic drill), `homeEntries`, `routeForHash`, `hrefFor` and `HOME_HREF` keep
    their current signatures and behaviour.
  - `src/ui/stub-routes.tsx` (test-only, never imported by `src/main.tsx` or any production module):
    `SEVEN_STUB_ROUTES`, one stub screen per activity.
  - DOM component tests (happy-dom) for AC#1 and AC#2. A route-table test for AC#3.
  - `e2e/support/home-fixture.ts`: builds a standalone HTML page holding the server-rendered seven-stub Home and
    `src/ui/app.css` inline, for `page.setContent` (D-1).
  - `e2e/support/layout.ts`: one new check, `expectInView` (each matching element sits fully inside the viewport
    and its content is not clipped, at each sweep width).
  - `e2e/layout-sweep.spec.ts` (locked, see 5): one new `SWEEP_STATES` entry "Home with seven stub activities",
    an optional per-state `check` hook used only by that entry, and one probe for `expectInView`.
  - README: two sentences in "Screens and the layout sweep".
- Not doing:
  - Any screen for Learn, Advanced drill, Focus drill, Chart, Progress or Settings, or any production `ROUTES`
    change. Each screen story registers its own entry (task description).
  - Paths for unshipped activities. The stubs use `/<id>`, and each screen story picks its own path (A-2).
  - Rank on Home (REQ-010.2, E09), Resume deck (REQ-010.3, E07), "Start here" (REQ-010.4, E03).
  - Changes to `src/ui/Home.tsx`, `src/ui/App.tsx`, `src/ui/app.css` or `src/main.tsx`. The existing Home already
    sorts by `order`, renders only the entries it is given and passes 44 px rows (A-6).
  - A new e2e spec file, a stub build of the app, a second preview server, a build flag, new npm scripts, CI jobs,
    lint rules, Playwright config changes or new dependencies. No slow test.
  - Deriving sweep states automatically from `ROUTES`, and the all-screen axe and touch-target walks (TASK-2.12,
    TASK-2.13).
  - Editing `src/ui/App.routing.test.tsx`, `src/ui/routes.test.ts`, `e2e/smoke.spec.ts` or `src/ui/App.test.tsx`.
    They stay unchanged and must still pass.
- Scope budget: files=8, lines=420   (routes.ts ~45, stub-routes.tsx ~20, route-table.test.ts ~80, Home.activities.test.tsx ~120, home-fixture.ts ~35, layout.ts ~45, layout-sweep.spec.ts ~45, README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Activity ids are `learn`, `basic`, `advanced`, `focus`, `chart`, `progress`, `settings`, in that order | yes | `basic` is already the shipped id (`src/ui/routes.ts:16`) and `chart` is the TASK-2.1 stub id (`src/ui/App.routing.test.tsx:11`). The rest are the first word of each REQ-010.1 label, lower-cased. Ids are internal, never shown | `advanced-drill`, `focus-drill` |
| A-2 | `ACTIVITIES` fixes id, label and position only. It does not fix `path`. Stub screens use `path: '/<id>'` | yes | A path is part of a screen's URL, and the story that ships the screen should choose it. Basic drill already uses `/basic`, which equals `/<id>` | Fix all seven paths now |
| A-3 | `routeTableErrors` also reports a label or `order` that disagrees with the catalogue, and duplicate ids or paths, besides unknown activities | yes | AC#1's order depends on every entry's `order` matching REQ-010.1, and a duplicate path would make one entry unreachable (`routeForHash` returns the first match, `src/ui/routes.ts:31`). TASK-2.1 deferred "duplicate id or path" validation to this story (`doit/TASK-2.1/spec.md:36`). Each check is about 2 lines | Unknown-id check only |
| A-4 | "None is cut off" (AC#4) means: for each entry link, at each sweep width, its box has `left >= 0` and `right <= document.documentElement.clientWidth` (0.01 px tolerance), and its own `scrollWidth <= clientWidth + 1` (text not clipped) | yes | Matches the sweep's existing scroll-width tolerance style (`e2e/support/layout.ts:47`). The existing no-horizontal-scroll check cannot see content clipped by `overflow: hidden` | Visual screenshot comparison |
| A-5 | The cut-off check runs at every `SWEEP_WIDTHS` width (320, 375, 390, 768, 1024, 1280, 1440), not only at 320 and 1440 | yes | It covers AC#4's two widths and costs 5 more resizes per run | Only `[320, 1440]` |
| A-6 | `Home.tsx`, `App.tsx` and `app.css` need no change. Home already renders `homeEntries(routes)` in `order` (`src/ui/Home.tsx:5-15`) and each row is at least 44 px tall and full width (`src/ui/app.css:29-38`) | yes | If the seven-entry sweep fails, the builder may change `app.css` only and must record it | Pre-emptive CSS changes |
| A-7 | `src/ui/stub-routes.tsx` lives in `src/` (so happy-dom tests and the Playwright fixture can share it) and is counted by coverage. It stays out of the bundle because nothing on the `src/main.tsx` import graph imports it. SPEC-09 checks the built `dist/` | yes | One source for the seven stubs. Vite bundles only what `main.tsx` reaches | Duplicate the stubs in `e2e/support/` and in each test |

## 3. Current system
- Stack: React 19 + TypeScript 6 + Vite 8 (`package.json`), Vitest 5 with v8 coverage (`vite.config.ts:32-45`),
  Playwright 1.65 with `@axe-core/playwright` (`package.json:28,34`). DOM component tests opt in with
  `// @vitest-environment happy-dom` (`src/ui/App.routing.test.tsx:1`, README "Screens and the layout sweep").
- Route table: `src/ui/routes.ts:4-12` defines `RouteEntry {id, label, path, order, Screen}`. `ROUTES` holds only
  `{ id: 'basic', label: 'Basic drill', path: '/basic', order: 2, Screen: BasicDrill }` (`src/ui/routes.ts:15-17`).
  `homeEntries` sorts by `order`, stable, without mutating (`:25-27`). `routeForHash` matches the path exactly
  (`:29-32`). `ROUTES` is exported, so the TASK-2.12 and TASK-2.13 helpers can iterate it (task Notes, already done).
- Home: `src/ui/Home.tsx:4-22` renders `<h1>LimitFlash</h1>` and, when there are entries, `<nav aria-label="Activities">`
  with one `<a href="#<path>">label</a>` per entry. It has no hooks, so a server render equals the client render.
- App: `src/ui/App.tsx:14-36` takes `routes` (default `ROUTES`). A routed screen is drawn under a "Back to Home" link
  (`href="#/"`). Otherwise it draws Home. Both are inside `<main id="app-root">`.
- Labels: REQ-010.1 fixes them: "Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress and Settings"
  (`dreams/limit-flash/requirements.md:198`).
- Layout sweep: `e2e/layout-sweep.spec.ts:16-50` keeps the `SWEEP_STATES` list. For each state, `:52-68` runs the origin
  check, axe, touch targets, the no-horizontal-scroll check at `SWEEP_WIDTHS` (`e2e/support/layout.ts:3`), and the
  drill-card fit check when asked. The probes at `:70-148` run only in the two 375×667 projects. `playwright.config.ts:4`
  runs the sweep in Chromium and WebKit at 375×667, 390×844 and 1280×800. Playwright serves the production build
  (`playwright.config.ts:51`), which is why a seven-stub Home cannot be reached by URL without shipping stubs.
- Playwright can import `src/ui/Home.tsx` and render it with `react-dom/server` inside a spec. It transforms TSX with
  the automatic JSX runtime. Probe run 2026-12-06: `renderToStaticMarkup(<Home routes=[…]/>)` returned
  `<h1>LimitFlash</h1><nav aria-label="Activities"><ul class="home-entries"><li><a href="#/x">X</a></li></ul></nav>`.
- Precedent: TASK-2.2 shipped a stub route behind a build flag with a second preview server. TASK-4.1 D-2 removed it
  (`doit/TASK-4.1/spec.md:102`). This spec does not bring that back.
- Commands: `npm test` (Vitest + coverage, thresholds 70% overall, 90% `src/core/**`), `npm run lint` (ESLint
  `--max-warnings 0` + Prettier check), `npm run typecheck`, `npm run format`, `npm run e2e` (`package.json:10-20`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/ui/routes.ts` → `RouteEntry`, `homeEntries`, `HOME_HREF`, `hrefFor`. Do not write a second sort.
  - `src/ui/App.tsx` → render `<App routes={SEVEN_STUB_ROUTES} />` for AC#2. The back link is the shell's.
  - `src/ui/App.routing.test.tsx:21-58` → copy its render/settle/click pattern (`createRoot` + `act`, one macrotask
    after a click). Do not import from that file. It is a test file, and it is locked.
  - `e2e/support/layout.ts` → `SWEEP_WIDTHS`, `viewportOf`, the try/finally viewport-restore pattern of
    `expectNoHorizontalScroll` (`:33-59`) and its error-joining style.
  - `e2e/support/axe.ts` → unchanged. The sweep loop already calls it for the new state.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The seven-stub Home reaches the browser as a fixture page. `homeFixtureHtml(routes)` returns `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>LimitFlash</title><style>${app.css}</style></head><body><div id="root"><main id="app-root">${renderToStaticMarkup(<Home routes={routes}/>)}</main></div></body></html>`, and the sweep state opens it with `page.setContent` | A stub build behind a flag with a second preview server (removed in TASK-4.1 D-2); a `?stubs` URL switch (ships stubs); Playwright component testing (new dependency) | Satisfies "stub screens never ship" with no build or CI change. Home is hook-free, so the server markup is the markup the app renders, and the shell and CSS are the real ones. The page makes no requests | no | n/a |
| D-2 | Order comes from the catalogue. Each registration keeps its `order` field (task Notes), and `routeTableErrors` requires `order === ACTIVITIES index + 1` and `label === catalogue label` | Drop `order` and sort by catalogue index | Keeps `RouteEntry` and `homeEntries` unchanged (TASK-2.1 tests are locked). One test catches a wrong number | no | n/a |
| D-3 | Home entry labels are the REQ-010.1 names exactly: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings | — | Fixed by `dreams/limit-flash/requirements.md:198`, and "Basic drill" already ships | yes (user-visible text) | requirements (REQ-010.1) |
| D-4 | The AC#3 "route-table test" is a Vitest test over the production `ROUTES`: `expect(routeTableErrors(ROUTES)).toEqual([])`. On failure, Vitest prints the error strings, and each one names the entry. A sibling test proves the check fails on an unknown entry | A runtime throw at app start; narrowing `id` to a union type (a compile error, not a test failure, and it would break the `a`/`b`/`c` ids in the locked `routes.test.ts`) | AC#3 asks for a failing test that names the entry. No runtime cost in production | no | n/a |
| D-5 | Append-only edit of the locked `e2e/layout-sweep.spec.ts`: one new `SWEEP_STATES` entry "Home with seven stub activities", one cut-off probe and an optional per-state `check` hook (7 -> 9 tests). No assertion removed or loosened. Unlocked under TASK-2.1 and TASK-4.1 with reason "TASK-2.9 Q-1" | A new separate e2e file | Lean CI rule: one shared layout sweep | yes (locked test edit) | Q-1 |

## 5. Design

### Files to create / modify
- `src/ui/routes.ts` — modify: add `ACTIVITIES`, `ActivityId`, `routeTableErrors`.
- `src/ui/stub-routes.tsx` — create: `SEVEN_STUB_ROUTES` (test-only stub screens).
- `src/ui/route-table.test.ts` — create: acceptance tests for AC#3 and the catalogue (SPEC-03, SPEC-04).
- `src/ui/Home.activities.test.tsx` — create: happy-dom acceptance tests for AC#1 and AC#2 (SPEC-01, SPEC-02).
- `e2e/support/home-fixture.ts` — create: `homeFixtureHtml(routes)` (D-1).
- `e2e/support/layout.ts` — modify: add `expectInView`.
- `e2e/layout-sweep.spec.ts` — modify (locked): one `SWEEP_STATES` entry, optional `check` hook, one probe.
- `README.md` — modify: describe `ACTIVITIES`/`routeTableErrors` and the seven-stub sweep state.

### Locked files this story must change (orchestrator unlocks under the owner, with the reason)
| File | Owner (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/layout-sweep.spec.ts` | TASK-2.1 and TASK-4.1 | `SweepState` gains `readonly check?: (page: Page, name: string) => Promise<void>`. The loop calls `await state.check?.(page, state.name)` after the existing checks. One `SWEEP_STATES` entry is appended. One probe test is appended. Existing states, checks and probes are unchanged | 7 → 9 tests (1 state + 1 probe) |
- Unchanged and must still pass: `src/ui/App.routing.test.tsx`, `src/ui/routes.test.ts`, `src/ui/App.test.tsx`,
  `e2e/smoke.spec.ts` (Home still shows only "Basic drill" in production), `tests/readme.test.ts`.

### Components, interfaces and data
- `src/ui/routes.ts` (additions)
  ```ts
  /** The REQ-010.1 Home activities, in Home order. order = index + 1. */
  export const ACTIVITIES = [
    { id: 'learn', label: 'Learn' },
    { id: 'basic', label: 'Basic drill' },
    { id: 'advanced', label: 'Advanced drill' },
    { id: 'focus', label: 'Focus drill' },
    { id: 'chart', label: 'Chart' },
    { id: 'progress', label: 'Progress' },
    { id: 'settings', label: 'Settings' },
  ] as const;
  export type ActivityId = (typeof ACTIVITIES)[number]['id'];
  /** One message per problem, in table order; [] when the table is valid. Pure; input untouched. */
  export function routeTableErrors(routes: readonly Pick<RouteEntry, 'id' | 'label' | 'path' | 'order'>[]): string[];
  ```
  `RouteEntry.id` stays `string` (D-4). `ROUTES` is unchanged.
- `src/ui/stub-routes.tsx`
  ```ts
  /** Test-only: one stub screen per REQ-010.1 activity. Never import from production code. */
  export const SEVEN_STUB_ROUTES: readonly RouteEntry[];
  // = ACTIVITIES.map((a, i) => ({ id: a.id, label: a.label, path: `/${a.id}`, order: i + 1,
  //     Screen: () => <h1>{a.label} stub screen</h1> }))
  ```
  Each stub screen renders exactly one `h1` reading `<label> stub screen` (for example "Focus drill stub screen").
  The literal text `stub screen` is the marker SPEC-09 looks for in `dist/`.
- `e2e/support/home-fixture.ts`
  ```ts
  export function homeFixtureHtml(routes: readonly RouteEntry[]): string; // D-1 markup
  ```
  It reads `src/ui/app.css` with `node:fs` (path resolved from `import.meta.url`) and renders with
  `renderToStaticMarkup(createElement(Home, { routes }))` from `react-dom/server`. It is a `.ts` file using
  `createElement`, so no JSX is needed in `e2e/`.
- `e2e/support/layout.ts` (addition)
  ```ts
  /** Fails when a visible element matching `selector` is outside the viewport horizontally or clips its own
   *  content, at any of `widths` (project height kept, viewport restored). Fails when nothing matches. */
  export async function expectInView(page: Page, selector: string, label: string,
                                     widths: readonly number[] = SWEEP_WIDTHS): Promise<void>;
  ```
- `e2e/layout-sweep.spec.ts`: new state
  ```ts
  {
    name: 'Home with seven stub activities',
    open: async (page) => {
      await page.setContent(homeFixtureHtml(SEVEN_STUB_ROUTES));
      await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      await expect(page.locator('nav[aria-label="Activities"]').getByRole('link'))
        .toHaveText(['Learn', 'Basic drill', 'Advanced drill', 'Focus drill', 'Chart', 'Progress', 'Settings']);
    },
    check: (page, name) => expectInView(page, 'nav[aria-label="Activities"] a', name),
  }
  ```
  The label list is written out literally (not derived from `ACTIVITIES`), so the locked test states the behaviour.

### Rules and algorithms
- `routeTableErrors(routes)`: walk `routes` in table order with index `i`. For entry `e`:
  1. If `e.id` is not an `ACTIVITIES` id, push `Route "<id>" (<path>) is not a REQ-010.1 activity` and skip steps 2–3.
  2. If `e.label !== catalogue label`, push `Route "<id>" has label "<label>"; REQ-010.1 names it "<expected>"`.
  3. If `e.order !== catalogue index + 1`, push `Route "<id>" has order <order>; REQ-010.1 puts it at <expected>`.
  4. If an earlier entry has the same `id`, push `Route "<id>" is registered more than once`.
  5. If an earlier entry with a different id has the same `path`, push
     `Route "<id>" uses path "<path>", already used by "<earlierId>"`.
  Examples:
  - `ROUTES` (only basic, order 2) → `[]`. `SEVEN_STUB_ROUTES` → `[]`. `[]` → `[]`.
  - `[...ROUTES, { id: 'poker', label: 'Poker', path: '/poker', order: 8 }]` →
    `['Route "poker" (/poker) is not a REQ-010.1 activity']`.
  - `[{ id: 'chart', label: 'Charts', path: '/chart', order: 4 }]` →
    `['Route "chart" has label "Charts"; REQ-010.1 names it "Chart"', 'Route "chart" has order 4; REQ-010.1 puts it at 5']`.
  - `[basic, { ...basic }]` → `['Route "basic" is registered more than once']`.
  - `[basic, { id: 'chart', label: 'Chart', path: '/basic', order: 5 }]` →
    `['Route "chart" uses path "/basic", already used by "basic"']`.
- `expectInView`: save the viewport. For each width, set `{ width, height: original.height }` and evaluate. For every
  element matching `selector` whose box is non-empty and whose `visibility` is not `hidden`, record a failure when
  `rect.left < -0.01`, `rect.right > documentElement.clientWidth + 0.01`, or (`el.clientWidth > 0` and
  `el.scrollWidth > el.clientWidth + 1`). Failure line:
  `Cut off on <label> at <width> px: <tag> "<text, trimmed, max 40>" (left <l>, right <r>, viewport <clientWidth>)`,
  with l and r rounded to 0.1. If no visible element matches at some width, push `No visible <selector> on <label> at <width> px`.
  Restore the viewport in `finally`. Throw all lines joined by `\n`.

### Error handling and configuration
- No runtime errors are added. `routeTableErrors` is called only from tests.
- No configuration, settings, storage, network or new dependency.

## 6. Behaviour specification

Fixtures: `SEVEN_STUB_ROUTES` from `src/ui/stub-routes.tsx`. Happy-dom tests follow the render pattern of
`src/ui/App.routing.test.tsx:21-58`: `history.replaceState(null, '', '/')`, `createRoot` + `act`, one macrotask in
`act` after each click, unmount after each test. `LABELS` = `['Learn', 'Basic drill', 'Advanced drill',
'Focus drill', 'Chart', 'Progress', 'Settings']`, written out literally in each acceptance test file.

### SPEC-01: Home lists exactly the registered activities, in REQ-010.1 order, for every subset
- Verifies: AC#1
- Behaviour: Given each of the 128 subsets of `SEVEN_STUB_ROUTES` (bitmask 0..127 over the seven, with the table
  passed in reverse order so sorting is exercised), When `<App routes={subset} />` renders with no hash, Then the only
  `h1` reads "LimitFlash". The links inside `nav[aria-label="Activities"]` have texts equal to `LABELS` filtered to
  the subset (in `LABELS` order) and hrefs `#/<id>` in the same order, and there is exactly one link per registered
  activity. No label outside the subset appears anywhere in the page, and no text "stub screen" appears. For the empty
  subset there is no `nav` and no link. Each failure message names the bitmask.
- Verification: acceptance `src/ui/Home.activities.test.tsx::Home lists exactly the registered activities in REQ-010.1 order for every subset of the seven`

### SPEC-02: Each of the seven entries opens its stub screen and returns to Home
- Verifies: AC#2
- Behaviour: Given `<App routes={SEVEN_STUB_ROUTES} />` on Home, When, for each label in `LABELS` in turn, the
  learner clicks that entry link, Then `location.hash` is `#/<id>`, the only `h1` reads `<label> stub screen`, the
  "Activities" navigation is gone and a "Back to Home" link with href `#/` is shown. When the learner then clicks
  "Back to Home", Then `location.hash` is `#/`, the only `h1` reads "LimitFlash", all seven entries are listed in
  `LABELS` order, and `<label> stub screen` is gone. All seven round trips run in one mounted app, one after another.
- Verification: acceptance `src/ui/Home.activities.test.tsx::picking each of the seven Home entries opens its stub screen and Back to Home returns`

### SPEC-03: The production route table registers only REQ-010.1 activities
- Verifies: AC#3, AC#1
- Behaviour: Given the production `ROUTES`, When the route-table test runs, Then `routeTableErrors(ROUTES)` equals
  `[]` (today: Basic drill, order 2). Given `SEVEN_STUB_ROUTES`, Then it also equals `[]`. If a later story registers
  a non-activity, this test fails, and the failure output shows `Route "<id>" (<path>) is not a REQ-010.1 activity`.
- Verification: acceptance `src/ui/route-table.test.ts::the app route table registers only REQ-010.1 activities`

### SPEC-04: The route-table check names an unknown activity, a wrong label or order, and duplicates
- Verifies: AC#3
- Behaviour: Given the five example tables in section 5 "Rules and algorithms", When `routeTableErrors` runs, Then it
  returns exactly the listed message arrays (the `poker` entry yields
  `['Route "poker" (/poker) is not a REQ-010.1 activity']`) and does not mutate its input. Also,
  `ACTIVITIES.map(a => a.label)` equals `LABELS` and `ACTIVITIES.map(a => a.id)` equals
  `['learn', 'basic', 'advanced', 'focus', 'chart', 'progress', 'settings']`.
- Verification: acceptance `src/ui/route-table.test.ts::routeTableErrors names an entry that is not a REQ-010.1 activity`, acceptance `src/ui/route-table.test.ts::routeTableErrors names a wrong label or order and duplicate ids or paths`, acceptance `src/ui/route-table.test.ts::ACTIVITIES lists the REQ-010.1 activities in Home order`

### SPEC-05: The seven-entry Home passes the shared layout sweep, entries in order and never cut off
- Verifies: AC#4, AC#5, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given a fresh page in each of the 6 sweep projects (Chromium and WebKit × 375×667, 390×844, 1280×800),
  When the "Home with seven stub activities" state opens (`page.setContent(homeFixtureHtml(SEVEN_STUB_ROUTES))`), Then
  all of the following hold. The "LimitFlash" h1 is visible, and the Activities links read exactly `LABELS` in order.
  No request goes to another origin (the page makes none). axe reports zero violations. Every visible control is at
  least 44 × 44 CSS px. `scrollWidth <= clientWidth` at 320, 375, 390, 768, 1024, 1280 and 1440 px.
  `expectInView(page, 'nav[aria-label="Activities"] a', …)` passes at the same widths, so at 320 and at 1440 px all
  seven entries lie fully inside the viewport and none clips its text.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Home with seven stub activities passes the layout sweep`

### SPEC-06: The in-view check fails on a cut-off link, names it, and passes when it fits
- Verifies: AC#4, DoD#1
- Behaviour: Runs only in `chromium-375x667` and `webkit-375x667`, like the other probes (`e2e/layout-sweep.spec.ts:71-78`).
  Given `page.setContent('<!doctype html><body style="margin:0;overflow-x:hidden"><a href="#x" style="display:block;position:relative;left:300px;width:200px">Cut</a></body>')`,
  When `expectInView(page, 'a', 'probe')` runs, Then it rejects with a message containing `Cut off on probe at 320 px`
  and `a "Cut"`. Given `'<!doctype html><body style="margin:0"><a href="#x" style="display:block;max-width:100%">Fits</a></body>'`,
  Then it resolves. Given `'<!doctype html><body></body>'`, Then it rejects with a message containing
  `No visible a on probe at 320 px`. Afterwards `page.viewportSize()` equals the project viewport.
- Verification: acceptance `e2e/layout-sweep.spec.ts::in-view check fails on a cut-off link, names it and passes when it fits`

### SPEC-07: Lint, typecheck and Prettier pass with zero warnings
- Verifies: DoD#2
- Behaviour: Given the finished change, When the checks run, Then each exits 0 with no warnings.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-08: All tests and coverage thresholds pass
- Verifies: DoD#1, DoD#3
- Behaviour: Given the finished change, When `npm test` runs, Then every test passes and coverage stays at least 90%
  lines in `src/core/**` and 70% overall. `src/ui/routes.ts` and `src/ui/stub-routes.tsx` are 100% line-covered by
  SPEC-01..04. When `npm run e2e` runs, Then every test passes, with 2 more test definitions than before: the new state
  runs in all 6 projects, and the probe runs in 2 and is skipped in 4. The existing CI jobs run both commands.
- Verification: command `npm test && npm run e2e`

### SPEC-09: Stub screens never reach the production bundle, and production Home is unchanged
- Verifies: DoD#1, AC#1
- Behaviour: Given `npm run build`, When `dist/` is searched, Then no file contains the text `stub screen`. `e2e/smoke.spec.ts::Home's only interactive
  controls are the registered activity entries` still passes unchanged (production Home lists only "Basic drill").
- Verification: command `npm run build && ! grep -rqF "stub screen" dist`

### SPEC-10: README describes the activity catalogue and the seven-stub sweep state
- Verifies: DoD#7
- Behaviour: Given `README.md`, When read, Then the "Screens and the layout sweep" section states that a `ROUTES`
  entry must be one of the seven REQ-010.1 activities in `ACTIVITIES` (Learn, Basic drill, Advanced drill, Focus
  drill, Chart, Progress, Settings), with the same label and `order` = position, and that `routeTableErrors` in
  `src/ui/route-table.test.ts` fails the build otherwise. It also states that the sweep checks Home with all seven
  activities through test-only stub screens (`src/ui/stub-routes.tsx`), which never ship.
- Verification: command `grep -qF "ACTIVITIES" README.md && grep -qF "routeTableErrors" README.md && grep -qF "src/ui/stub-routes.tsx" README.md`

## 7. Edge cases
- Empty route table: SPEC-01 (bitmask 0, no nav) and SPEC-04 (`[]` → `[]`).
- Single entry and the full seven: SPEC-01 (bitmasks with 1 bit and 127), SPEC-02, SPEC-05.
- Registration order differs from Home order: SPEC-01 passes the table reversed.
- Unknown activity, wrong label, wrong order, duplicate id, duplicate path: SPEC-03, SPEC-04.
- Narrowest (320 px) and widest (1440 px) viewport, clipped entry: SPEC-05, with the check proven by SPEC-06.
- Long labels wrapping at 320 px: the longest label, "Advanced drill", is covered by SPEC-05 at 320 px.
- Deep link or unknown hash with seven routes: N/A. `routeForHash` is unchanged and covered by locked
  `src/ui/App.routing.test.tsx` and `src/ui/routes.test.ts`.
- Concurrency, storage, permissions, interruption, dependency failure: N/A. No async work, storage or network is added.

## 8. Security considerations
- Trust boundaries: none added. `location.hash` handling is unchanged (exact match only, `src/ui/routes.ts:29-32`).
  The fixture page's HTML is built from repo constants in a test process.
- No authn/authz, secrets, logging, randomness or new dependency. `react-dom/server` is part of the existing
  `react-dom` dependency, and it is used only in `e2e/`.
- Network: no new origin. SPEC-05's origin check covers the new state. The production bundle gains at most the `ACTIVITIES` constant and
  `routeTableErrors` (Rollup may drop them as unused). SPEC-09 checks that no stub ships.

## 9. Non-functional
- No horizontal scroll and no clipped entry at 320–1440 px, and every control at least 44 × 44 CSS px with seven
  entries (SPEC-05).
- Test cost: SPEC-01 renders 128 small trees in happy-dom and should take under 1 s. E2E adds 6 state runs (each a
  `setContent` + axe + about 14 resizes) and 2 probe runs. The expected added wall time is under 20 s locally. No slow test.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open http://localhost:5173/limitflash/. Production Home still shows only "Basic drill"
  (the seven-entry Home exists only in tests: `npm run e2e -- layout-sweep -g "seven stub"`).
- New tests (path → SPEC ids):
  - `src/ui/Home.activities.test.tsx` → SPEC-01, SPEC-02
  - `src/ui/route-table.test.ts` → SPEC-03, SPEC-04
  - `e2e/layout-sweep.spec.ts` (new state + probe) → SPEC-05, SPEC-06
- Judge's end-to-end scenario: run `npm test` and `npm run e2e`, and check that "Home with seven stub activities passes the
  layout sweep" ran green in all 6 projects. Temporarily add `{ id: 'poker', label: 'Poker', path: '/poker', order: 8,
  Screen: BasicDrill }` to `ROUTES`, then check that `npx vitest run src/ui/route-table.test.ts` fails with a message naming
  `poker`, and revert. Run `npm run build` and check that `grep -rF "stub screen" dist` finds nothing. Open the dev
  app and check that Home still lists only "Basic drill" and that it opens and returns.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-2.9/qa.md`.
- Q-1 (2026-12-06, auto-accepted, recommended): append-only edit of the locked `e2e/layout-sweep.spec.ts` (one new state, one cut-off probe, optional per-state `check` hook; no assertion removed or loosened). The orchestrator unlocks it under TASK-2.1 and TASK-4.1 with reason "TASK-2.9 Q-1" before the build. Recorded as D-5.
