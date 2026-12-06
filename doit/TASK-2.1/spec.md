# Spec: TASK-2.1 — Open Home and start a Basic drill

Status: READY (approved 2026-12-06)
Task: TASK-2.1 · Parent/epic: TASK-2 (Launch and choose) · Requirements: REQ-010.1 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-047.3, REQ-049.1) · Dream: limit-flash

## 1. Summary
When the app opens it shows Home: the heading "LimitFlash" and one entry per activity registered in a route table
(`src/ui/routes.ts`). Picking an entry opens that activity's screen, and every screen has a way back to Home. In this
story the production route table is empty (TASK-4.1 registers Basic drill in the same wave), so the behaviour is
proven with a stub Basic drill screen in DOM component tests. The story also creates the shared layout sweep
(`e2e/layout-sweep.spec.ts` plus helpers in `e2e/support/layout.ts`). Each registered screen or state gets an axe scan,
a no-horizontal-scroll check from 320 to 1440 px, a 44 × 44 CSS px control check, an own-origin request check and an
optional drill-card-fits-375 × 667 check. Home is registered as the first state.

## 2. Scope
- In scope:
  - `src/ui/routes.ts`: the `RouteEntry` type, the production `ROUTES` table (empty here), `homeEntries`,
    `routeForHash`, `hrefFor`, `HOME_HREF`.
  - `src/ui/Home.tsx`: the Home screen (heading plus entry list).
  - `src/ui/App.tsx`: hash-based screen switching (D-2) between Home and a registered screen, plus the shell's
    back-to-Home control (D-5). `App` takes an optional `routes` prop (default `ROUTES`) so tests can inject stubs.
  - `src/ui/app.css`, imported once from `src/main.tsx`: layout only (box sizing, centred column, system font, entry
    rows and back control at least 44 × 44 CSS px). No colours (TASK-2.15).
  - `happy-dom` as a dev dependency (D-1) for DOM component tests, enabled per file with
    `// @vitest-environment happy-dom`.
  - Tests: acceptance `src/ui/App.routing.test.tsx` (happy-dom), unit `src/ui/routes.test.ts`, acceptance
    `e2e/layout-sweep.spec.ts` (Home state plus 4 self-test probes of the checks), helpers `e2e/support/layout.ts`.
  - `README.md`: a short "Screens and the layout sweep" section (DoD#9).
- Not doing:
  - Registering Basic drill or building its screen (TASK-4.1 AC#8). There is no production entry and no stub screen
    in the production bundle. Stubs live only in test files.
  - A new e2e journey. With an empty production route table no e2e can pick an entry. TASK-4.1 AC#8 covers the real
    Home → Basic drill → Home journey. Per the Lean CI rule, this story's only new e2e file is the layout sweep.
  - TLH palette, colour tokens, logo or visual snapshots (TASK-2.15 / REQ-050.1, TASK-2.11). Only the system font
    stack is set, as the task Notes require ("system fonts only").
  - Route-table validation (unknown activity, duplicate id or path), the REQ-010.1 activity order and the seven
    stub activities (TASK-2.9). Rank, Resume deck and "Start here" on Home (E09, E07, E03).
  - Auto-iterating the route table from the sweep, and the all-screen axe and touch-target route walks
    (TASK-2.12, TASK-2.13). Focus management on screen change (TASK-2.13). Keyboard shortcuts (REQ-046.3 stories).
  - Vite `base` path, GitHub Pages, PWA, CSP (TASK-2.2, 2.3, 2.4, 2.8).
  - Changing `playwright.config.ts` (its matrix already gives `layout-sweep.spec.ts` all six projects,
    `playwright.config.ts:4`), `vite.config.ts`, `eslint.config.js`, `tsconfig.json`, CI workflows, `e2e/smoke.spec.ts`,
    `e2e/support/axe.ts`, `src/ui/App.test.tsx`, `tests/**` or any `src/core/**` file. No new npm script or CI job.
    No slow test.
- Scope budget: files=12, lines=620   (routes ~45, Home ~30, App ~45, css ~45, main 1, routes test ~55, routing test ~160, layout helpers ~100, sweep spec ~110, README ~20, package.json 1, lock ~10)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The sweep's registry is an explicit list `SWEEP_STATES` in `e2e/layout-sweep.spec.ts`. Each later story adds one entry per screen or state, and it is not derived from `ROUTES` | yes | DoD#7 says each story "registers" its screens and states, and drill states need setup that a route alone cannot express (TASK-2.12 "registered fixture states"). An explicit list stays readable | Derive one state per `ROUTES` entry automatically (TASK-2.12/2.13 can add this) |
| A-2 | The scroll check runs at the union of the DoD#1 and DoD#7 widths, `[320, 375, 390, 768, 1024, 1280, 1440]`. It resizes the page width with `page.setViewportSize`, keeps the project's height, and restores the viewport afterwards. It runs in every sweep project | yes | DoD#1 names 320/375/390/1280/1440 and DoD#7 names 320/375/768/1024/1440. One list covers both with no new Playwright projects, and REQ-047.1 keeps the matrix at 6 projects (`playwright.config.ts:13-17`) | Add Playwright projects per width (changes the locked tooling matrix test `tests/tooling/e2e-projects.test.ts`) |
| A-3 | "Interactive element" for the 44 px check means the visible elements matching `a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [tabindex]:not([tabindex="-1"])`. Visible means a non-zero bounding box and computed `visibility` not `hidden`. It passes when both sides are ≥ 43.99 px (float tolerance). It is measured at the project's viewport | yes | Matches TLH practice (44 px `min-height`/`min-width` on controls, `limitholdem/src/ui/styles.css:38-43`) and REQ-046.4. Hidden controls cannot be tapped | Measure at 375 × 667 only; include hidden elements |
| A-4 | "A drill card fits 375 × 667" is an opt-in per-state flag `drillCard: true`. The check sets the viewport to 375 × 667 and passes when `document.documentElement.scrollHeight <= clientHeight` (no vertical scroll). Home does not set it | yes | REQ-047.3 is "without vertical scrolling". Only drill-card states (TASK-4.1 onward) need it | Measure a specific card element's bounding box |
| A-5 | Every sweep state also records the origin of every request made while it opens and fails on any origin other than the app's. This is how DoD#2 is met for Home (and DoD#8 for later states) | yes | DoD#2 asks for an e2e that records requests while Home loads. Putting it in the sweep covers every later state with no new e2e (Lean CI rule) | A separate test in `e2e/smoke.spec.ts` (already has one for the shell, `e2e/smoke.spec.ts:29-37`) |
| A-6 | The sweep spec includes 4 self-test probes (`page.setContent` fixtures). Each probe shows that its check fails on a bad input and passes on a good one, and the touch probe includes a hidden 0 × 0 button that must be skipped. The probes run only in the two 375×667 projects (`chromium-375x667`, `webkit-375x667`); in the other 4 projects they call `test.skip()` based on `test.info().project.name` (detective D-1, Lean CI) | yes | Same pattern as the axe helper self-test (`e2e/smoke.spec.ts:17-27`). The "skip" behaviour is tested with an input that would fail if it were not skipped (standing lesson) | Run probes in all 6 projects; put probes in a separate spec (Lean CI rule allows only the sweep) |
| A-7 | An unknown hash (`#/nope`), `#`, `#/` or no hash all show Home and leave the URL as it is. Paths match exactly, so `#/basic/` is not `#/basic` | yes | Simplest safe fallback. Nothing points at an unknown path | Rewrite the URL to `#/`; show a "not found" screen |
| A-8 | Layout CSS: `*, *::before, *::after { box-sizing: border-box }`, `body { margin: 0; font-family: system-ui, sans-serif }`, `#app-root` is a centred column `max-width: 640px`, `padding: 16px`, and long words wrap (`overflow-wrap: anywhere`). No colours are set (browser defaults until TASK-2.15) | yes | Mobile-first (vision), no horizontal scroll at 320 px, and the font stack the task Notes and TLH use (`limitholdem/src/ui/styles.css:1-6`). Styling `#app-root` by id keeps `src/ui/App.test.tsx`'s exact markup valid | TLH's 1040 px column (`limitholdem/src/ui/styles.css:23-30`) |
| A-9 | `e2e/smoke.spec.ts` and `src/ui/App.test.tsx` stay unchanged and still pass. With `ROUTES` empty and no hash, App renders exactly `<main id="app-root"><h1>LimitFlash</h1></main>` (static render uses the server snapshot `''`), and Home has no controls | yes | Avoids touching TASK-1.1 files. TASK-4.1 must adapt both when it registers Basic drill (scope concern) | Loosen both now |
| A-10 | Hash navigation goes through plain `<a href="#/…">` links. The browser updates `location.hash` and fires `hashchange`, and App reads the hash with `useSyncExternalStore`. A link adds a history entry, so browser Back (or iOS swipe back) returns to Home | yes | No router library needed. Verified in happy-dom 21.0.4: anchor clicks, `history.back()` and `location.hash =` all fire `hashchange` (probe run 2026-12-06) | `pushState` with state objects (TLH, `limitholdem/src/ui/App.tsx:385`); a router library (new dependency) |

## 3. Current system
- App shell: `src/ui/App.tsx:3-9` renders `<main id="app-root"><h1>LimitFlash</h1></main>` and is mounted by
  `src/main.tsx:5-13` into `#root` (`index.html:9`). The page title is "LimitFlash" (`index.html:6`). No CSS exists yet.
- Unit tests: Vitest, `environment: 'node'` (`vite.config.ts:29`). The normal group includes
  `src/**/*.test.{ts,tsx}` and `tests/**` (`vite.config.ts:20-23`). Coverage is v8 over `src/**` excluding tests and
  `src/main.tsx`, with thresholds of 70% lines overall and 90% in `src/core/**` (`vite.config.ts:32-41`). The
  existing static-markup test is `src/ui/App.test.tsx:5-7`. 50 unit tests today (`npx vitest list`, 2026-12-06).
- E2E: Playwright 1.65.1 builds and previews on port 4173 (`playwright.config.ts:44-49`, `baseURL`
  `playwright.config.ts:42`). `**/layout-sweep.spec.ts` is already in `FULL_MATRIX_SPECS` (`playwright.config.ts:4`), so it
  runs in chromium/webkit × 375×667, 390×844, 1280×800 (6 projects), and the locked tooling test
  `tests/tooling/e2e-projects.test.ts:33-49` asserts that. 24 e2e tests today (4 smoke tests × 6 projects).
- Lint: `src/ui/**` gets react-hooks rules (`eslint.config.js:67`). `src/core/**` is pure and must not import
  `src/ui` (`eslint.config.js:45-48`). Prettier runs in `npm run lint` (`package.json:13`).
- `happy-dom` 21.0.4 is already in `package-lock.json:2107-2125` as an optional peer of Vitest and is installed in
  `node_modules`. Adding it to `devDependencies` only flips its lock flags and adds the root entry.
- TLH Trainer (sibling): UI tests use happy-dom with `react-dom/client` + `act` and
  `IS_REACT_ACT_ENVIRONMENT = true` (`limitholdem/tests/ui/newer-data.acceptance.test.tsx:1-24`), with no Testing
  Library. Its back control text is "Back to Home" (`limitholdem/src/ui/report/ReportScreen.tsx:141-142`). Its home
  menu is a column of full-width ≥ 44 px controls (`limitholdem/src/ui/styles.css:38-43,68-74`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `e2e/support/axe.ts:8-17` → `expectNoAxeViolations(page)` for the sweep's axe step (do not write a second axe helper).
  - `e2e/smoke.spec.ts:29-37` → the request-origin recording pattern (`page.on('request')` + `new URL(url).origin`).
  - `e2e/smoke.spec.ts:17-27` → the self-test probe pattern (`page.setContent` with a failing then passing fixture).
  - `limitholdem/tests/ui/*.acceptance.test.tsx` → happy-dom + `createRoot` + `act` component-test pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Add `happy-dom` `21.0.4` (exact pin, same as TLH) to `devDependencies`. DOM tests opt in per file with `// @vitest-environment happy-dom` and use `react-dom/client` + `act`. No Testing Library. | jsdom; happy-dom + `@testing-library/react`; no DOM library (AC#2 then has no automated test until TASK-4.1's e2e) | AC#2 needs a click → screen → back test, and the user rule says "detail in jsdom component tests". happy-dom is already in the lock and installed, and matches the sibling project | yes | auto-accepted (Q-1, recommended option) |
| D-2 | Screens live at hash URLs: Home is `/` (no hash or `#/`), and a registered screen is `#<path>` (e.g. `#/basic`). | History-API paths (`/limitflash/basic`, which need a 404.html fallback on GitHub Pages for reload and deep links); in-memory state with no URL (browser Back leaves the app) | Works on static GitHub Pages hosting under `/limitflash/` with no server rewrites, makes no requests, and gives working browser Back / iOS swipe back. URLs are user-visible and become bookmark and PWA start URLs | yes | auto-accepted (Q-2, recommended option) |
| D-3 | Home and back-control presentation and text: under the h1 "LimitFlash", a navigation landmark labelled "Activities" holding a list of full-width rows (one link per entry, text = the entry's `label`, min 44 px tall, 1 px border, 8 px radius, no underline, 12 px gap), omitted entirely when no entry is registered. Every routed screen shows a "Back to Home" link at the top, at least 44 × 44 px | Back text "Home", "‹ Home" or "Back"; entries as buttons; an empty "No activities yet" message on an empty Home; each screen draws its own back control | Matches TLH Trainer's wording ("Back to Home") and menu layout, so the two apps read the same (REQ-050 spirit). Links are the right semantics for navigation | yes | auto-accepted (Q-3, recommended option) |
| D-4 | `RouteEntry = { id, label, path, order, Screen }`. `path` is `/${string}`. Home lists `homeEntries(routes)` sorted by ascending `order`, with a stable sort for ties | Entry without `Screen` and a separate screen map | Task description fixes `{id, label, path, order}`. `Screen` keeps "one registration line" per screen (task Notes) | no | n/a |
| D-5 | The back-to-Home link is drawn by the App shell above every routed screen, not by each screen | Each screen renders its own | One implementation for every later screen. TASK-4.1 AC#8's "screen's back control" is satisfied by the shell's link on that screen | no | n/a |
| D-6 | The production `ROUTES` is `[]` in this story | Register Basic drill with a placeholder screen | AC#1 says Basic drill is "registered by TASK-4.1", and TASK-2.9 says no entry may point at a screen that does not exist | no | n/a (task text) |

## 5. Design

### Files to create / modify
- `src/ui/routes.ts` — create: `RouteEntry`, `ROUTES`, `HOME_HREF`, `hrefFor`, `homeEntries`, `routeForHash`.
- `src/ui/Home.tsx` — create: Home screen component.
- `src/ui/App.tsx` — modify: hash-driven switch between Home and a routed screen, plus the shell back link.
- `src/ui/app.css` — create: layout CSS (A-8, D-3).
- `src/main.tsx` — modify: `import './ui/app.css';`.
- `src/ui/routes.test.ts` — create: unit tests (SPEC-07).
- `src/ui/App.routing.test.tsx` — create: acceptance DOM tests with happy-dom (SPEC-01 … SPEC-06).
- `e2e/support/layout.ts` — create: shared sweep helpers.
- `e2e/layout-sweep.spec.ts` — create: the shared layout sweep (`SWEEP_STATES`, Home) and 4 probes (SPEC-09 … SPEC-13).
- `package.json` — modify: add `"happy-dom": "21.0.4"` to `devDependencies` (alphabetical, after `globals`).
- `package-lock.json` — modify: via `npm install --save-dev --save-exact happy-dom@21.0.4`.
- `README.md` — modify: "Screens and the layout sweep" section.

### Components, interfaces and data
- `src/ui/routes.ts`
  ```ts
  import type { ComponentType } from 'react';
  export interface RouteEntry {
    readonly id: string;          // e.g. 'basic'
    readonly label: string;       // Home entry text, e.g. 'Basic drill'
    readonly path: `/${string}`;  // e.g. '/basic' → URL hash '#/basic'
    readonly order: number;       // Home position, ascending
    readonly Screen: ComponentType;
  }
  export const ROUTES: readonly RouteEntry[] = [];          // later stories add one line each
  export const HOME_HREF = '#/';
  export function hrefFor(entry: RouteEntry): string;       // `#${entry.path}`
  export function homeEntries(routes: readonly RouteEntry[]): RouteEntry[];  // new array, sorted by order, stable; input untouched
  export function routeForHash(routes: readonly RouteEntry[], hash: string): RouteEntry | undefined;
  ```
  `routeForHash` removes one leading `#` and returns the first entry whose `path` equals the rest exactly. Otherwise
  it returns `undefined`, which means Home.
- `src/ui/Home.tsx`: `Home({ routes }: { readonly routes: readonly RouteEntry[] }): JSX.Element` renders
  `<h1>LimitFlash</h1>`. When `homeEntries(routes)` is non-empty it then renders
  `<nav aria-label="Activities"><ul className="home-entries"><li><a href={hrefFor(e)}>{e.label}</a></li>…</ul></nav>`
  (keyed by `id`). It returns a fragment: `<main>` belongs to App.
- `src/ui/App.tsx`: `export interface AppProps { readonly routes?: readonly RouteEntry[] }` and
  `App({ routes = ROUTES }: AppProps): JSX.Element`. It reads `hash` via
  `useSyncExternalStore(subscribe, () => window.location.hash, () => '')`, where `subscribe` adds and removes a
  `hashchange` listener on `window`. If `routeForHash(routes, hash)` is an entry, it renders
  `<main id="app-root"><a className="back-link" href={HOME_HREF}>Back to Home</a><entry.Screen /></main>`.
  Otherwise it renders `<main id="app-root"><Home routes={routes} /></main>`. No attributes are added to `<main>` or
  `<h1>` (A-9).
- `e2e/support/layout.ts`
  ```ts
  export const SWEEP_WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440] as const;
  export const MIN_TARGET_PX = 44;
  export const DRILL_CARD_VIEWPORT = { width: 375, height: 667 } as const;
  export async function expectNoHorizontalScroll(page: Page, label: string, widths?: readonly number[]): Promise<void>;
  export async function expectTouchTargets(page: Page, label: string): Promise<void>;
  export async function expectDrillCardFits(page: Page, label: string): Promise<void>;
  export function recordRequestOrigins(page: Page): string[];   // live array, filled by page.on('request')
  export function expectOnlyOrigin(origins: readonly string[], origin: string, label: string): void;
  ```
- `e2e/layout-sweep.spec.ts`
  ```ts
  interface SweepState {
    readonly name: string;                         // used in test titles and failure messages
    readonly open: (page: Page) => Promise<void>;  // navigate/set up, then wait until the state is visible
    readonly drillCard?: boolean;                  // A-4
  }
  const SWEEP_STATES: readonly SweepState[] = [
    { name: 'Home', open: async (page) => { await page.goto('/'); await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible(); } },
  ];
  ```
  For each state: ``test(`${state.name} passes the layout sweep`, …)``. The steps, in order: start
  `recordRequestOrigins`, `await state.open(page)`, `expectOnlyOrigin(origins, new URL(page.url()).origin, name)`,
  `expectNoAxeViolations` (error re-thrown as `axe on <name>:\n<message>`), `expectTouchTargets`,
  `expectNoHorizontalScroll`, then `expectDrillCardFits` if `drillCard`. A header comment tells later stories to add
  one entry per new screen or state.

### Rules and algorithms
- Scroll check: remember `page.viewportSize()`. For each width `w`, call `setViewportSize({ width: w, height })`
  and evaluate `[document.documentElement.scrollWidth, document.documentElement.clientWidth]`. If
  `scrollWidth > clientWidth`, record it. Restore the viewport. If anything was recorded, throw one
  `Error` with one line per failing width: `Horizontal scroll on <label> at <w> px: scrollWidth <sw> > clientWidth <cw>`.
  Example: a 400 px-wide block (+ 8 px default body margin) fails at 320, 375 and 390 but not at 768.
- Touch check: in the page, collect visible elements (A-3) and their `getBoundingClientRect()`. Fail when
  `width < 43.99 || height < 43.99`. Throw
  `Touch targets under 44 x 44 CSS px on <label>:` followed by one line per element,
  `- <tag> "<name>" (<w> x <h>)`. `<tag>` is the lower-case tag name and `<name>` is `aria-label` or trimmed
  `textContent`, both cut to 40 chars. `<w>` and `<h>` are rounded to 1 decimal place. Example: a 40 × 40 `<button>Go</button>`
  gives `- button "Go" (40 x 40)`.
- Drill-card check: set the viewport to 375 × 667, compare `scrollHeight` with `clientHeight` of
  `document.documentElement`, then restore the viewport. On failure, throw
  `Drill card does not fit 375 x 667 on <label>: scrollHeight <sh> > clientHeight <ch>`.
- Origin check: `recordRequestOrigins` pushes `new URL(request.url()).origin` for every `request` event.
  `expectOnlyOrigin` throws `Requests to another origin on <label>: <distinct foreign origins, comma-separated>`.
- Home ordering: `homeEntries([{id:'chart',order:5,…},{id:'basic',order:2,…}])` → `basic`, `chart`. With equal
  `order` the input order is kept.
- Hash resolution: `routeForHash(R, '#/basic')` → basic. `''`, `'#'`, `'#/'`, `'#/nope'` and `'#/basic/'` → `undefined`.

### Error handling and configuration
- No runtime errors are added. Unknown hashes fall back to Home (A-7).
- The sweep's helpers throw plain `Error`s with the messages above. Playwright reports them as test failures.
- No new config, env var or npm script.

## 6. Behaviour specification

Test fixtures used by `src/ui/App.routing.test.tsx` (happy-dom): `STUB_ROUTES` =
`[{ id: 'chart', label: 'Chart', path: '/chart', order: 5, Screen: () => <h1>Chart stub</h1> },
{ id: 'basic', label: 'Basic drill', path: '/basic', order: 2, Screen: () => <h1>Basic drill stub</h1> }]`.
Each test starts with `history.replaceState(null, '', '/')` and renders `<App routes={…} />` into a fresh container
with `createRoot` inside `act`. After a click it waits for one macrotask inside `act`. It unmounts afterwards.

### SPEC-01: Home shows the heading and one entry per registered activity, in route order
- Verifies: AC#1
- Behaviour: Given the app opens with no hash and `STUB_ROUTES` registered, When it renders, Then the only `h1` reads
  "LimitFlash", a navigation landmark labelled "Activities" contains exactly 2 links with texts
  `["Basic drill", "Chart"]` (in that order) and hrefs `["#/basic", "#/chart"]`, and the stub screens' headings are absent.
- Verification: acceptance `src/ui/App.routing.test.tsx::Home shows LimitFlash and one entry per registered activity in route order`

### SPEC-02: Home lists exactly the production route table's entries
- Verifies: AC#1
- Behaviour: Given the app opens with no hash and the default `ROUTES`, When it renders, Then the `h1` reads
  "LimitFlash", the number of links equals `ROUTES.length` and their texts equal
  `homeEntries(ROUTES).map(e => e.label)`, and the "Activities" navigation exists only when `ROUTES.length > 0` (today: no
  links and no navigation).
- Verification: acceptance `src/ui/App.routing.test.tsx::Home lists exactly the activities in the app route table`

### SPEC-03: Picking Basic drill opens its screen, and Back to Home returns
- Verifies: AC#2
- Behaviour: Given Home with `STUB_ROUTES`, When the learner clicks the "Basic drill" link, Then `location.hash` is
  `#/basic`, the heading "Basic drill stub" is shown, the "LimitFlash" heading and the "Activities" navigation are
  gone, and a link "Back to Home" with href `#/` is shown. When the learner then clicks "Back to Home", Then
  `location.hash` is `#/`, the "LimitFlash" heading and both entries are shown again, and "Basic drill stub" is gone.
- Verification: acceptance `src/ui/App.routing.test.tsx::picking Basic drill opens its screen and Back to Home returns to Home`

### SPEC-04: Browser Back from a screen returns to Home
- Verifies: AC#2
- Behaviour: Given the learner opened "Basic drill" from Home by clicking its link, When `history.back()` runs (browser
  Back / iOS swipe back), Then Home is shown with the "LimitFlash" heading and "Basic drill stub" is gone.
- Verification: acceptance `src/ui/App.routing.test.tsx::browser Back from a screen returns to Home`

### SPEC-05: Opening the app at a screen's URL shows that screen (reload / deep link)
- Verifies: AC#2
- Behaviour: Given `location.hash` is `#/chart` before the first render, When the app renders, Then "Chart stub" and the
  "Back to Home" link are shown and the "LimitFlash" heading is not.
- Verification: acceptance `src/ui/App.routing.test.tsx::opening the app at a registered screen URL shows that screen`

### SPEC-06: Unknown or empty hashes show Home
- Verifies: AC#1
- Behaviour: Given `STUB_ROUTES`, When the app is rendered with the hash set to each of `#/nope`, `#/` and
  `#/basic/` in turn, Then each time Home is shown with the "LimitFlash" heading and 2 entries, and no stub screen
  heading is shown. Each case fails if the hash were treated as a screen.
- Verification: acceptance `src/ui/App.routing.test.tsx::unknown or empty URLs show Home`

### SPEC-07: Route helpers order entries and resolve hashes exactly
- Verifies: AC#1, AC#2
- Behaviour: Given entries with orders `[5, 2, 2]` (ids `c`, `a`, `b`), When `homeEntries` runs, Then the ids are
  `['a', 'b', 'c']` and the input array is unchanged. `hrefFor({path:'/basic'})` is `'#/basic'` and `HOME_HREF` is
  `'#/'`. Given two entries `/basic` and `/chart`, `routeForHash` returns basic for `'#/basic'`, chart for `'#/chart'`,
  and `undefined` for `''`, `'#'`, `'#/'`, `'#/nope'`, `'#/basic/'` and `'##/basic'` (only one leading `#` is
  removed).
- Verification: unit `src/ui/routes.test.ts::homeEntries sorts by order, keeps ties stable and does not mutate`, unit `src/ui/routes.test.ts::routeForHash matches a path exactly and returns undefined for Home and unknown hashes`

### SPEC-08: The static shell render is unchanged while no activity is registered
- Verifies: AC#1
- Behaviour: Given the default empty `ROUTES` and a server render (no `window`), When `renderToStaticMarkup(<App />)`
  runs, Then the markup is exactly `<main id="app-root"><h1>LimitFlash</h1></main>` (existing test, unchanged).
- Verification: unit `src/ui/App.test.tsx::App renders only the app root with its heading`

### SPEC-09: Home passes the shared layout sweep
- Verifies: DoD#1, DoD#2, DoD#6, DoD#7, DoD#8, DoD#10, AC#1
- Behaviour: Given a fresh browser context in each of the 6 sweep projects (chromium/webkit × 375×667, 390×844,
  1280×800), When the "Home" state opens (`/`, heading "LimitFlash" visible), Then all of the following hold:
  every request recorded while it opened has the app's origin; axe reports zero violations; every visible
  interactive element is at least 44 × 44 CSS px (Home has none today, and later entries are covered automatically);
  and `scrollWidth <= clientWidth` at 320, 375, 390, 768, 1024, 1280 and 1440 px.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Home passes the layout sweep`

### SPEC-10: The scroll-width check fails on content wider than the viewport
- Note: SPEC-10 … SPEC-13 run only in `chromium-375x667` and `webkit-375x667` and are skipped in the other 4 projects (A-6).
- Verifies: DoD#1, DoD#7
- Behaviour: Given `page.setContent` with a `<div style="width:400px;height:10px">`, When `expectNoHorizontalScroll(page,
  'probe')` runs, Then it rejects with a message containing `Horizontal scroll on probe at 320 px`, `at 375 px` and
  `at 390 px` and not containing `at 768 px`. Given content `<div style="max-width:100%;height:10px">`, Then it resolves.
- Verification: acceptance `e2e/layout-sweep.spec.ts::scroll-width check fails on content wider than the viewport and passes when it fits`

### SPEC-11: The touch-target check fails on a 40 × 40 control, names it, and skips hidden controls
- Verifies: DoD#1, DoD#10
- Behaviour: Given content `<button style="width:40px;height:40px;padding:0">Go</button>`, When
  `expectTouchTargets(page, 'probe')` runs, Then it rejects with a message containing
  `Touch targets under 44 x 44 CSS px on probe` and `button "Go" (40 x 40)`. Given content
  `<button style="width:44px;height:44px;padding:0">Go</button><button hidden>Hidden</button>`, Then it resolves.
  The hidden button would fail at 0 × 0 if it were measured.
- Verification: acceptance `e2e/layout-sweep.spec.ts::touch-target check fails on a 40 x 40 button, names it and skips hidden controls`

### SPEC-12: The drill-card check fails when the page is taller than 375 × 667
- Verifies: DoD#7
- Behaviour: Given content `<div style="height:900px">`, When `expectDrillCardFits(page, 'probe')` runs, Then it rejects
  with a message containing `Drill card does not fit 375 x 667 on probe`. Given `<div style="height:300px">`, Then it
  resolves, and afterwards `page.viewportSize()` equals the project's viewport again.
- Verification: acceptance `e2e/layout-sweep.spec.ts::drill-card check fails on a page taller than 375 x 667 and passes when it fits`

### SPEC-13: The origin check fails on a request to another origin and names it
- Verifies: DoD#2, DoD#8
- Behaviour: Given `recordRequestOrigins(page)` and `page.setContent('<img src="http://127.0.0.1:9/probe.gif" alt="">')`
  (waited until `load`), When `expectOnlyOrigin(origins, 'http://localhost:4173', 'probe')` runs, Then it throws a
  message containing `Requests to another origin on probe: http://127.0.0.1:9`. Given only
  `['http://localhost:4173']`, Then it does not throw.
- Verification: acceptance `e2e/layout-sweep.spec.ts::origin check fails on a request to another origin and names it`

### SPEC-14: Lint, typecheck and Prettier pass with zero warnings
- Verifies: DoD#4
- Behaviour: Given the finished change, When the checks run, Then each exits 0 with no warnings.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-15: Unit tests and coverage thresholds pass, and all tests pass in CI
- Verifies: DoD#3, DoD#5
- Behaviour: Given the finished change, When `npm test` runs, Then 58 tests pass and coverage meets 90% lines in
  `src/core/**` and 70% overall. `npm run e2e` passes 38 tests and skips 16 (54 listed). The same commands run in the existing CI jobs.
- Verification: command `npm test && npm run e2e`

### SPEC-16: README documents Home's route table and the layout sweep
- Verifies: DoD#9
- Behaviour: Given `README.md`, When read, Then a section "Screens and the layout sweep" states the following. Home
  lists one entry per `ROUTES` entry in `src/ui/routes.ts` (fields id, label, path, order, Screen) by `order`. A
  screen opens at `#/<path>` and shows "Back to Home". A new screen adds one `ROUTES` line, and each screen or state
  adds one `SWEEP_STATES` entry in `e2e/layout-sweep.spec.ts`. The sweep runs axe, no horizontal scroll at 320, 375,
  390, 768, 1024, 1280 and 1440 px, the 44 × 44 CSS px control check, the own-origin request check, and (for
  `drillCard` states) the 375 × 667 fit check. DOM component tests opt in with `// @vitest-environment happy-dom`.
- Verification: command `grep -q "src/ui/routes.ts" README.md && grep -q "SWEEP_STATES" README.md && grep -q "happy-dom" README.md && grep -q "Back to Home" README.md`

## 7. Edge cases
- Empty route table (production today): Home shows only the heading and no navigation. SPEC-02, SPEC-08.
- Entries registered out of order or with equal `order`: SPEC-01, SPEC-07.
- Unknown hash, `#/`, trailing slash: SPEC-06, SPEC-07. Reload or deep link to a screen: SPEC-05.
- Browser Back (history) from a screen: SPEC-04.
- Narrow 320 px and wide 1440 px viewports: SPEC-09, with the check proven by SPEC-10.
- Hidden controls are skipped by the 44 px check: SPEC-11.
- Duplicate ids/paths and unknown activities: N/A here. Validation is TASK-2.9 AC#3, and with an empty table they cannot occur.
- Concurrency, storage, permissions, dependency failure: N/A. No storage, network or async work is added.

## 8. Security considerations
- Trust boundary: `location.hash` is user-controlled. It is only compared for exact equality with route paths, never
  parsed further, rendered as HTML or used to build a URL or request. React escapes all rendered text.
- No authn/authz, secrets, logging or randomness involved.
- New dependency: `happy-dom` 21.0.4 is dev-only and never shipped in the bundle (D-1, Q-1 auto-accepted). It is already present in
  the lock as Vitest's optional peer.
- Network: hash navigation makes no requests. No fonts or external assets are added (system font stack). Checked by
  SPEC-09's origin check.

## 9. Non-functional
- No horizontal scroll at 320–1440 px (SPEC-09). Controls are ≥ 44 × 44 CSS px (SPEC-09/11).
- E2E cost: +14 test runs (Home state × 6 projects + 4 probes × 2 projects at 375×667; the probes are skipped in the other 4 projects). Each is a `goto` or `setContent` plus at most 7 resizes, so
  the expected added wall time is under 30 s locally. Unit: +8 tests, all under 1 s.
- Bundle: no runtime dependency is added. The CSS is under 1 KB.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview` then open `http://localhost:4173/` (Home shows "LimitFlash" with no entries until TASK-4.1 registers Basic drill). Also `npm run e2e -- e2e/layout-sweep.spec.ts`.
- New tests (path → SPEC ids):
  - `src/ui/App.routing.test.tsx` → SPEC-01 … SPEC-06 (6 tests, acceptance, happy-dom)
  - `src/ui/routes.test.ts` → SPEC-07 (2 tests, unit)
  - `e2e/layout-sweep.spec.ts` → SPEC-09 … SPEC-13 (5 tests: Home state in 6 projects = 6 runs; 4 probes in the 2 375×667 projects = 8 runs, skipped in the other 4 = 16 skips; acceptance)
  - Unchanged: `src/ui/App.test.tsx` (SPEC-08), `e2e/smoke.spec.ts`.
  - Expected totals: `npm test` 58 passed (50 + 6 + 2). `npm run e2e` 38 passed (24 + 6 + 8) and 16 skipped (54 listed). `npm run test:tooling`
    unchanged at 18. Use one `it`/`test` per SPEC item with loops inside (no `it.each`/`test.describe.each`) so the
    counts hold. The sweep's state tests are generated by a `for` over `SWEEP_STATES`, which is 1 entry today.
- End-to-end scenario for the Judge:
  1. `npm test -- src/ui` is green with 9 tests in 3 files. `npm run e2e -- e2e/layout-sweep.spec.ts` is green with 14 passed and 16 skipped.
  2. Temporarily add to `ROUTES` the entry `{ id: 'basic', label: 'Basic drill', path: '/basic', order: 2, Screen: () => createElement('h1', null, 'Basic drill') }`
     (with `import { createElement } from 'react'`). Run `npm run dev`, open
     Home, pick "Basic drill", see its screen and the "Back to Home" link, go back, then use browser Back. Run the sweep:
     it still passes because the entry rows are ≥ 44 px. Revert.
  3. Temporarily set `.home-entries a { min-height: 30px }` with the step-2 entry present; the sweep's Home test
     fails naming `a "Basic drill"`. Revert.
  4. Temporarily give `#app-root` `min-width: 400px`; the Home sweep test fails naming 320, 375 and 390 px. Revert.
  5. `npm run lint && npm run typecheck && npm test && npm run e2e` are green.
- Orchestrator-only steps (not for the builder): record in TASK-1.1's backlog notes that the shell's DoD#6/#9
  exemption (TASK-1.1 Q-1) is closed by this task's sweep, and check TASK-2.1's AC/DoD in Backlog.

## 11. Open questions
- None. Q-1, Q-2 and Q-3 were auto-accepted in autopilot with the recommended options (see `doit/TASK-2.1/qa.md`; D-1, D-2, D-3). Detective D-1 (probes only at 375×667) is folded into A-6.

## 12. Clarifications log
See `doit/TASK-2.1/qa.md`.
