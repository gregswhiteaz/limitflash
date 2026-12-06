# Spec: TASK-2.4 — Launch the app with no network after the first visit

Status: READY (approved 2026-12-06; Q-1 and Q-2 auto-accepted in autopilot, recommended options)
Task: TASK-2.4 · Parent/epic: TASK-2 · Requirements: REQ-045.1, REQ-045.2, REQ-051.2 · Dream: limit-flash

## 1. Summary
The production build gains a service worker at `/limitflash/sw.js` with scope `/limitflash/`. A build-time Vite
plugin writes it and lists every file in `dist/`: HTML, JS (with the chart data inlined in it), CSS, the manifest
and the icons. On the first visit the worker precaches all of them into one versioned cache and then serves the
app cache-first, so later launches work with no network. The worker is a port of TLH Trainer's precache plugin and
worker. The cache name carries a hash of the build, so each deploy installs a new cache and deletes the old one.
Registration only happens in production builds, so `npm run dev` is unchanged.

## 2. Scope
- In scope:
  - `tools/pwa/precache-plugin.ts` (new): lists the build output, hashes it into a version and renders
    `<outDir>/sw.js` from the template.
  - `src/pwa/service-worker.js` (new): the worker template (install precache, activate cleanup, cache-first fetch).
  - `src/pwa/register-service-worker.ts` (new): registers `<base>sw.js` with scope `<base>` after `load`, only when
    `import.meta.env.PROD`.
  - `src/main.tsx`: one import and one call.
  - `vite.config.ts`: register `precachePlugin()` after `installPlugin()`.
  - `eslint.config.js`: service-worker globals for the template.
  - `playwright.config.ts`: `serviceWorkers: 'block'` by default (D-4). Only the offline specs allow workers.
  - `tests/tooling/support/sandbox.ts`: copy `src/pwa` into the sandbox.
  - Tests: one e2e journey (`e2e/offline.spec.ts`), one opt-in slow timing spec (`e2e/offline-launch.slow.spec.ts`),
    a shared e2e helper, two unit test files in `src/pwa/`, and one tooling unit test for the plugin.
  - `README.md`: an "Offline" paragraph under Deployment.
- Not doing:
  - No update UX: no "Update available" notice, Reload button or `skipWaiting` message. That is TASK-2.10
    (REQ-053). This story only makes sure a new deploy replaces the old cache (SPEC-05).
  - No offline e2e across a deck, a lesson, the chart viewer or Progress. That is REQ-045.3 / TASK-9.6. This story
    opens every screen that exists today (the route table holds only Basic drill).
  - No CSP (TASK-2.8). §8 lists what the CSP will need.
  - No new dependency. `vite-plugin-pwa` and Workbox are not used (D-1).
  - No new CI job or workflow change. The new e2e journey runs in the existing `e2e` job. The slow spec is opt-in
    and does not run in CI.
  - No change to any locked test. `e2e/smoke.spec.ts`, `e2e/pages-base-path.spec.ts`, `e2e/layout-sweep.spec.ts`,
    `e2e/deployed.spec.ts`, `tests/readme.test.ts`, `tests/tooling/install-build.test.ts` and the other
    `tests/tooling/*.test.ts` files stay byte-identical.
  - No negative-control e2e ("offline fails without the worker"). Lean CI allows one journey; the builder's
    mutant runs (§10) show the journey fails without the worker instead.
  - No offline support for `/limitflash` without the trailing slash (A-5).
  - No change to `src/ui` or `e2e/layout-sweep.spec.ts`: no new screen, state or control.
- Scope budget: files=15, lines=700   (precache-plugin.ts ~75, service-worker.js ~80, register-service-worker.ts
  ~35, register-service-worker.test.ts ~70, service-worker.test.ts ~130, precache-plugin.test.ts ~80,
  e2e/support/offline.ts ~70, offline.spec.ts ~75, offline-launch.slow.spec.ts ~30, README ~10, five one-to-three
  line config edits)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The cache name prefix is `limitflash-precache-`, and activate deletes only caches with that prefix | yes | Every project site on `gregswhiteaz.github.io` shares one origin, and so one Cache Storage. A unique prefix means LimitFlash never deletes another app's cache, and another app never deletes LimitFlash's | TLH's `tlh-precache-` (would collide if TLH ever moved to Pages) |
| A-2 | The precache version is the first 16 hex chars of SHA-256 over each output file's path and bytes, as in TLH | yes | Any change to any built byte gives a new `sw.js`, so the browser installs a new cache. An unchanged build keeps the same `sw.js` and causes no reinstall | Use `package.json` version or the git SHA (a deploy without a version bump would serve stale files) |
| A-3 | A navigation request is answered with the cached `index.html`. Any other same-origin GET is answered from the cache, falling back to the network. Non-GET and cross-origin requests are not intercepted | yes | The app's routes are hash routes (`src/ui/routes.ts:6-7`), so every navigation is to `/limitflash/` and needs `index.html`. Same as TLH (`limitholdem/src/pwa/service-worker.js:55-70`) | Network-first navigations (slower, and needs a timeout to stay usable on a weak signal) |
| A-4 | A failed registration is ignored (no error shown, nothing logged). The app still works online | yes | Private browsing and some embedded browsers have no service worker. Offline is a progressive feature. Same as TLH (`register-service-worker.ts:9-16`) | Log a console warning |
| A-5 | Only URLs under `/limitflash/` work offline. `https://gregswhiteaz.github.io/limitflash` (no slash) needs the network for GitHub's redirect | yes | A worker at `/limitflash/sw.js` cannot control `/limitflash`, because it is outside its scope. The manifest's `start_url` and the README URL both have the slash (`tools/pwa/install-plugin.ts:16`, README "Deployment") | A root-scoped worker (needs a `Service-Worker-Allowed` header, which Pages cannot set) |
| A-6 | The e2e journey opens `http://localhost:4173/limitflash/` directly, not `/` | yes | `vite preview` redirects `/` to `/limitflash/`. That redirect is outside the worker's scope, so it fails offline (prototype: `net::ERR_INTERNET_DISCONNECTED`). On Pages, `/` is a different site anyway | — |

## 3. Current system
- Vite 8.3.8, React 19, TypeScript 6, Vitest 5.1, Playwright 1.65.1 (`package.json:20-49`). `base: '/limitflash/'`
  (`vite.config.ts:29`). Plugins today are `[react(), installPlugin()]` (`vite.config.ts:30`).
- `tools/pwa/install-plugin.ts:45-66` (TASK-2.3) emits `manifest.webmanifest` and three icons in `generateBundle`.
  TASK-2.3 D-1 (`doit/TASK-2.3/spec.md` §4) planned for this story: a `tools/pwa/precache-plugin.ts` with
  `enforce: 'post'` and `closeBundle` sees those files in `dist/` and lists them, with no change to the install
  plugin. The prototype confirmed it (§3 Prototype).
- The chart data is not a separate file. `src/core/chart/full-ring.ts:9-10` imports `full-ring.json` and
  `full-ring.manifest.json`, so Vite inlines both into `assets/index-<hash>.js`. A clean build writes exactly seven
  files: `assets/index-<hash>.js`, `assets/index-<hash>.css`, `icons/apple-touch-icon-180.png`,
  `icons/icon-192.png`, `icons/icon-512.png`, `index.html` and `manifest.webmanifest` (`dist/` at HEAD 672cf52).
  "Chart data cached" in AC#1/AC#3 therefore means the JS bundle is cached and grading works offline.
- Routing is hash-based. `ROUTES` (`src/ui/routes.ts:15-17`) holds one entry today: `basic` → `#/basic`. Home
  renders one link per entry inside `<nav aria-label="Activities">` (`src/ui/Home.tsx:10-18`). Every route screen
  is rendered with a "Back to Home" link above it (`src/ui/App.tsx:22-29`). `e2e/smoke.spec.ts:39-48` (LOCKED)
  pins that Home's only links are the registered entries.
- `src/main.tsx:1-14` renders `<App>`. It is excluded from coverage (`vite.config.ts:38`).
- Tests:
  - `npm test` covers `src/**` and `tests/**` except `tests/tooling/**` and `*.slow.test.*`, with v8 coverage
    over `src/**/*.{ts,tsx}` (`vite.config.ts:20-24,34-45`). `.js` files are not in coverage, so the worker template
    does not count toward the coverage percentage. Its behaviour is unit-tested (SPEC-05, SPEC-06).
  - `npm run test:tooling` covers `tests/tooling/**` (`vite.config.ts:8-15`). The Tooling workflow runs it when
    `tools/**`, `vite.config.ts`, `playwright.config.ts`, `eslint.config.js` or other config files change, and
    once a day (`.github/workflows/tooling.yml:4-34`).
  - Playwright (`playwright.config.ts`): `*.spec.ts` other than smoke and layout-sweep run only in
    `chromium-375x667` and `webkit-375x667` (`:4,23-35`). `*.slow.spec.ts` are ignored unless `SLOW_TESTS=1`, and
    then only the 375×667 projects run them (`:20-26,39`). The webServer builds into `dist/` and serves it with
    `vite preview` on 4173 (`:45-56`). Global `use` is `{ baseURL: 'http://localhost:4173' }` (`:42`). The
    `serviceWorkers` option is not set, so Playwright's default `'allow'` applies today.
  - Runner summaries at HEAD 672cf52: `npm test` 29 files / 126 tests; `npm run test:tooling` 8 files / 26 tests;
    `npm run e2e` 54 passed / 18 skipped.
- `tests/tooling/support/sandbox.ts:31-47` copies `src/main.tsx` and the dirs `src/ui`, `src/core`, `e2e/support`
  and `tools/pwa` into a temp project and runs npm scripts there. Once `main.tsx` imports `./pwa/...` and the
  plugin reads `src/pwa/service-worker.js`, the sandbox's typecheck and build fail unless `src/pwa` is copied too.
- `tests/tooling/coverage.test.ts:29-43` (LOCKED) bounds coverage using the line count of `src/ui` and `src/core`
  only. Adding `src/pwa` to the sandbox adds about 35 fully covered lines. That changes the worst-case
  "overallLow" ratio by well under 1 percentage point (bound < 46% vs threshold 70%), so the locked test stays
  valid.
- `eslint.config.js:67` applies React rules to `src/ui`. There is no service-worker globals block yet, so the
  template fails lint with `'caches' is not defined` (prototype). TLH's fix is one line
  (`limitholdem/eslint.config.js:42`).
- `tsconfig.json` has `allowJs` + `checkJs` and includes `src` and `tools`, so the worker template is type-checked
  against the DOM lib. TLH's JSDoc `@typedef` block (`limitholdem/src/pwa/service-worker.js:5-14`) makes that pass.
  Prototype: `tsc` exit 0.
- CI: the `e2e` job runs `npm run e2e` in the Playwright 1.65.1 container on every push (`.github/workflows/ci.yml:46-64`).
  `pages-build` uploads `dist/` as is (`ci.yml:85-91`), so the generated `sw.js` is deployed at
  `/limitflash/sw.js`. `deployed-smoke` runs only `e2e/deployed.spec.ts` (`ci.yml:136`).
- No other story covers offline launch. `backlog task list -l dream-limit-flash --plain | grep -iE
  "update|version|offline"` returns TASK-2.10 (update notice, depends on this task) and TASK-7.10 (deck survives an
  update). Neither is needed for this story's ACs.
- Existing code to reuse:
  - `limitholdem/tools/pwa/precache-plugin.ts:1-81` → port whole: `listOutputFiles`, `precacheVersion`,
    `renderServiceWorker`, `readPrecacheList`, `precacheProblems`, `precachePlugin`. Changes: plugin name
    `limitflash-precache`. `precacheProblems` and `readPrecacheList` are kept because the tooling unit test uses
    them.
  - `limitholdem/src/pwa/service-worker.js:1-70` → port whole. Change: `CACHE_PREFIX = 'limitflash-precache-'`
    (A-1). It already resolves files against `registration.scope` (`urlOf`), so `/limitflash/` needs no other
    change.
  - `limitholdem/src/pwa/register-service-worker.ts:1-31` → port whole. It already uses `BASE_URL` for both URL
    and scope.
  - `limitholdem/src/main.tsx:3,28` → the import and the `registerServiceWorker(browserServiceWorkerHost())` call.
  - `limitholdem/tests/pwa/service-worker.test.ts:1-150` → port to `src/pwa/service-worker.test.ts`. Change:
    scope and URLs under `/limitflash/` and the `limitflash-precache-` prefix. The template is read with
    `new URL('./service-worker.js', import.meta.url)` (prototype: 6/6 pass).
  - `limitholdem/tests/pwa/precache.test.ts:1-75` → port to `tests/tooling/precache-plugin.test.ts`.
  - `limitholdem/e2e/support/offline.ts:1-60` → `waitForServiceWorkerControl` (extended to return `scope`),
    `relaunchOffline` and `recordNetwork`, in `e2e/support/offline.ts`.
- Prototype (spec writer, outside the repo, at HEAD 672cf52 with Playwright 1.65.1):
  - The ported plugin listed all seven files in `sw.js`.
  - Both `chromium-375x667` and `webkit-375x667` passed with `context.setOffline(true)` and a registered worker:
    registration scope `http://localhost:4173/limitflash/`, script `…/limitflash/sw.js`, state `activated`.
    Cache Storage held exactly the seven built URLs. Offline, Home → Basic drill → grade worked, with no failed
    request. Every response had `fromServiceWorker() === true` in both browsers.
  - Offline launch to the Basic drill screen rendering took 57–77 ms. WebKit also fetched `manifest.webmanifest`
    offline; Chromium did not.
  - Without the worker (`serviceWorkers: 'block'`) the offline launch failed in both browsers.
  - Full `npm run e2e` with the change: 56 passed / 18 skipped. `tsc` exit 0, ESLint exit 0 after the globals line.
  - Mutants against the journey, each killed in both browsers:
    - CSS left out of the precache list: the cache-vs-build diff fails.
    - No navigate → `index.html` mapping: offline `goto` fails.
    - No registration call: the control wait times out.
    - Scope narrowed to `/limitflash/basic/`: the control wait times out.
  - Mutants against the unit test: activate deleting every cache, or no cache, fails "activate deletes older
    precaches only".
  - `npm run dev`: no registration (`import.meta.env.PROD` is false). The plugin does not run (`apply: 'build'`).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | A hand-written build plugin plus a ~70-line worker template, ported from TLH Trainer | `vite-plugin-pwa` / Workbox (new dependency, a much larger generated worker, an ask item) | No dependency. Proven in TLH with the same toolchain. Slots in after `installPlugin()` as TASK-2.3 D-1 planned | no | n/a |
| D-2 | Update model: cache-first, versioned cache, no `skipWaiting`. A new deploy's worker installs in the background and takes over at the next launch once every LimitFlash window is closed. Activate then deletes the old cache | `skipWaiting()` + `clients.claim()` on install (takes over at once, but an open page could mix two builds); network-first navigations | No `skipWaiting`: an open page is never switched mid-drill, so two builds are never mixed. TLH's model, and TASK-2.10's "Update available" + Reload builds on the waiting worker. A deploy reaches the learner on the launch after the one that downloads it, once every LimitFlash window has closed | yes | Q-1 (auto-accepted in autopilot, recommended option; not a user decision) |
| D-3 | The worker lives at `/limitflash/sw.js` (file `sw.js` at the root of `dist/`), with scope `/limitflash/` | `service-worker.js`; a hashed name | The URL is permanent once deployed: `sw.js` is never renamed or removed. If the worker is ever retired, a `sw.js` that unregisters itself is shipped at the same URL. Both alternatives were equally permanent; this name matches TLH | yes | Q-2 (auto-accepted in autopilot, recommended option; not a user decision; flagged for user review) |
| D-4 | `playwright.config.ts` sets `serviceWorkers: 'block'` in the global `use`. `e2e/offline.spec.ts` and `e2e/offline-launch.slow.spec.ts` set `test.use({ serviceWorkers: 'allow' })` | Leave the default `'allow'` for every spec (prototype: the existing 54 still pass) | Existing specs check network traffic and should keep seeing the network, not the worker's cache. TLH does the same (`limitholdem/playwright.config.ts:13-15`). Each test has its own context, so no cache carries over between tests either way | no | n/a |
| D-5 | AC#1 is checked inside the e2e journey: Cache Storage after the first visit equals every file in `dist/` except `sw.js`. The test lists `dist/` with its own `readdirSync`, not the plugin's helper | A tooling build test comparing `sw.js`'s list with the output (TLH's `precache.acceptance.test.ts`) | It checks the real cache, which is what AC#1 says. An independent listing means a bug in `listOutputFiles` cannot hide itself. It needs no extra build. The webServer has already built `dist/` (`playwright.config.ts:49`) | no | n/a |
| D-6 | AC#2's 2 s bound is checked only in the opt-in slow spec `e2e/offline-launch.slow.spec.ts` (`npm run e2e:slow`). The normal journey checks offline readiness functionally, with Playwright's default 5 s expect timeout | A 2 s assertion in the CI journey | Standing rule: strict timing bounds are opt-in (README "Test groups"; `playwright.config.ts:20-26,39`). Measured margin is about 25× (57–77 ms vs 2000 ms) | no | n/a |
| D-7 | Unit tests for app code (`src/pwa`) go in the normal suite. The plugin's unit test goes in the tooling group | Everything in tooling (as TASK-2.3 D-3) | `src/pwa` changes do not trigger the Tooling workflow, so its tests must run on every push. `tools/**` changes do trigger the Tooling workflow (`tooling.yml:7`) | no | n/a |

## 5. Design

### Files to create / modify
- `tools/pwa/precache-plugin.ts` — new. Port of TLH's plugin (§3).
- `src/pwa/service-worker.js` — new. Worker template.
- `src/pwa/register-service-worker.ts` — new. `registerServiceWorker`, `browserServiceWorkerHost`.
- `src/pwa/service-worker.test.ts` — new, unit (SPEC-05, SPEC-06).
- `src/pwa/register-service-worker.test.ts` — new, unit (SPEC-07).
- `src/main.tsx` — import, then call `registerServiceWorker(browserServiceWorkerHost())` after `render`.
- `vite.config.ts` — `import { precachePlugin } from './tools/pwa/precache-plugin';` and
  `plugins: [react(), installPlugin(), precachePlugin()]`.
- `eslint.config.js` — add
  `{ files: ['src/pwa/service-worker.js'], languageOptions: { globals: globals.serviceworker } },` after line 67.
- `playwright.config.ts` — global `use: { baseURL: 'http://localhost:4173', serviceWorkers: 'block' }`, plus a
  comment naming the two specs that allow workers (D-4).
- `tests/tooling/support/sandbox.ts` — `SANDBOX_DIRS` gains `'src/pwa'`. Update the comment above it.
- `tests/tooling/precache-plugin.test.ts` — new, unit (SPEC-08).
- `e2e/support/offline.ts` — new. Shared helpers for the two offline specs.
- `e2e/offline.spec.ts` — new, acceptance (SPEC-01..04).
- `e2e/offline-launch.slow.spec.ts` — new, acceptance, opt-in (SPEC-03).
- `README.md` — "Offline" paragraph at the end of `## Deployment` (SPEC-10).

### Components, interfaces and data
`tools/pwa/precache-plugin.ts` (Node only; imports `node:crypto`, `node:fs`, `node:path`, `vite` types):
```ts
export function listOutputFiles(outDir: string): string[];        // sorted POSIX paths, without root 'sw.js'
export function precacheVersion(outDir: string, files: readonly string[]): string; // /^[0-9a-f]{16}$/
export function renderServiceWorker(template: string, files: readonly string[], version: string): string;
export function readPrecacheList(swSource: string): string[];
export function precacheProblems(list: readonly string[], files: readonly string[]): string[];
export function precachePlugin(): Plugin; // name 'limitflash-precache', apply 'build', enforce 'post'
```
- Template markers: `/* @precache-files */ []` and `/* @precache-version */ ''`. Each must occur exactly once.
  Otherwise `renderServiceWorker` throws `Error('service-worker template is missing marker <marker>')`.
- `precachePlugin().closeBundle(error?)`: returns without writing if `error` is set. Otherwise it reads
  `<root>/src/pwa/service-worker.js`, lists `<outDir>`, and writes `<outDir>/sw.js`.

`src/pwa/service-worker.js` (rendered into `sw.js`):
- `PRECACHE_FILES` (paths relative to the scope), `PRECACHE_VERSION`, `CACHE_PREFIX = 'limitflash-precache-'`,
  `CACHE = CACHE_PREFIX + PRECACHE_VERSION`. `urlOf(file) = new URL(file, registration.scope).href`.
- `install`: `caches.open(CACHE)`, then `addAll` of one `new Request(urlOf(file), { cache: 'reload' })` per file, in
  list order, inside `waitUntil`. If any file fails, install fails and the old worker stays in control. No
  `skipWaiting` (D-2).
- `activate`: delete every cache whose name starts with `CACHE_PREFIX` and is not `CACHE`, then `clients.claim()`.
- `fetch`: ignore non-GET and cross-origin requests (no `respondWith`). A navigation is answered with
  `cache.match(urlOf('index.html'), { ignoreVary: true })`. Any other request is answered with
  `cache.match(request, { ignoreVary: true })`. Either falls back to `fetch(request)` on a miss.

`src/pwa/register-service-worker.ts`:
```ts
export interface ServiceWorkerHost {
  readonly production: boolean;
  readonly baseUrl: string;
  readonly container: { register(url: string, options: { scope: string }): Promise<unknown> } | undefined;
  onLoad(listener: () => void): void;
}
export function registerServiceWorker(host: ServiceWorkerHost): void;
export function browserServiceWorkerHost(): ServiceWorkerHost;
```
- `registerServiceWorker` does nothing unless `host.production` is true and `host.container` is defined. Otherwise
  it calls, on load, `container.register(baseUrl + 'sw.js', { scope: baseUrl })` and swallows a rejection (A-4).
- `browserServiceWorkerHost()` returns `production: import.meta.env.PROD`, `baseUrl: import.meta.env.BASE_URL`
  (`/limitflash/`), `container: navigator.serviceWorker` if `'serviceWorker' in navigator`, else `undefined`.
  `onLoad` calls the listener now if `document.readyState === 'complete'`, else once on `window` `load`.

`e2e/support/offline.ts` exports:
- `APP_URL = 'http://localhost:4173/limitflash/'`.
- `waitForServiceWorkerControl(page): Promise<{ scope; scriptURL; state }>`. Event-driven: waits for
  `navigator.serviceWorker.ready`, for a controller (`controllerchange`) and for the active worker's state to be
  `activated`.
- `cachedUrls(page): Promise<string[]>`: every request URL in every cache of the origin, sorted.
- `relaunchOffline(context): Promise<Page>`: `context.setOffline(true)`, then `context.newPage()`.
- `recordNetwork(page): { urls; notFromWorker; failed }`. `notFromWorker` collects `"<status> <url>"` for each
  response with `fromServiceWorker() === false`. `failed` collects `"<url> <errorText>"` from `requestfailed`.

### Rules and algorithms
- Precache list = every regular file under `outDir`, recursively, as POSIX paths relative to it, sorted, without
  the root `sw.js`. Example at HEAD with this change: `["assets/index-<h>.js", "assets/index-<h>.css",
  "icons/apple-touch-icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "index.html",
  "manifest.webmanifest"]`.
- Deploy replacement: a new build with any changed byte gets a new `PRECACHE_VERSION`, so `sw.js` differs. On the
  user's next online launch, the browser's update check fetches `sw.js` past the HTTP cache (the default
  `updateViaCache: 'imports'`) and installs the new worker into `limitflash-precache-<new>`. Every file is fetched
  with `cache: 'reload'`, so a CDN or browser HTTP cache cannot mix two builds. When no window uses the old worker
  any more, the new one activates, deletes `limitflash-precache-<old>` and serves the new build. An unchanged build
  keeps byte-identical `sw.js`, so no reinstall happens.
- Ordering: `precachePlugin` runs in `closeBundle` with `enforce: 'post'`, after every file (including
  `installPlugin`'s assets and the final `index.html`) has been written. A later plugin that rewrites `index.html`
  in `transformIndexHtml` (TASK-2.8's CSP) is still listed and hashed correctly.

### Error handling and configuration
- Build: a template missing a marker fails the build with the error above. A failed bundle (`closeBundle(error)`)
  writes no `sw.js`.
- Runtime: a registration failure is swallowed (A-4). An install failure (any file 404 or network error) leaves
  the previous worker and cache in place, and the browser retries on a later navigation.
- No settings, environment variables or user-visible text are added.

## 6. Behaviour specification

### SPEC-01: After the first visit the cache holds every built file
- Verifies: AC#1, DoD#1
- Behaviour: Given the production build in `dist/` served at `http://localhost:4173/limitflash/` and a fresh
  context with service workers allowed, When the learner opens `/limitflash/`, sees Home and the worker controls
  the page, Then `cachedUrls(page)` equals, as a sorted list, `APP_URL + f` for every regular file `f` under
  `dist/` (recursive, POSIX-relative) except `sw.js`. That list contains `index.html`, `manifest.webmanifest`, at
  least one `assets/*.js`, at least one `assets/*.css` and the three `icons/*.png`.
- Verification: acceptance `e2e/offline.spec.ts::after one online visit the app launches offline at /limitflash/ and opens every screen from the cache`

### SPEC-02: The worker registers at /limitflash/ with scope /limitflash/
- Verifies: AC#4, DoD#1
- Behaviour: Given the first visit in SPEC-01, When `waitForServiceWorkerControl(page)` resolves, Then it returns
  exactly `{ scope: 'http://localhost:4173/limitflash/', scriptURL: 'http://localhost:4173/limitflash/sw.js',
  state: 'activated' }`, in both `chromium-375x667` and `webkit-375x667`. The offline relaunch in SPEC-03 then
  opens `http://localhost:4173/limitflash/`, which is the same path. The worker URL is exactly
  `/limitflash/sw.js` (pins D-3, Q-2); SPEC-07 pins the same path at registration.
- Verification: acceptance `e2e/offline.spec.ts::after one online visit the app launches offline at /limitflash/ and opens every screen from the cache`

### SPEC-03: Offline relaunch shows an interactive Home (functional in CI, ≤ 2 s opt-in)
- Verifies: AC#2, DoD#1
- Behaviour: Given a finished first visit, When the app is relaunched offline, Then Home is interactive: functionally in CI, and within 2000 ms in the opt-in slow group.
  - Given the first visit has finished and the first page is closed, When the context goes offline
    (`context.setOffline(true)`) and a new page opens `http://localhost:4173/limitflash/`, Then the `h1`
    "LimitFlash" is visible within Playwright's default 5 s expect timeout and `navigator.onLine` is `false`.
    Clicking Home's "Basic drill" entry then renders the drill (SPEC-04), which proves Home is interactive. This
    runs in Chromium and WebKit in CI.
  - Slow group (`npm run e2e:slow`, Chromium and WebKit at 375×667): after the same first visit, the time from
    just before `offline.goto(APP_URL, { waitUntil: 'commit' })` until the "Basic drill" link has been clicked and
    the "Trash" answer button is visible is ≤ 2000 ms. Each locator wait uses `timeout: 2000`, and the measured
    value is printed (`offline launch to interactive: <n> ms`). This is stricter than "Home interactive", because
    it includes the click being handled and the drill rendering. Prototype: 57–77 ms.
- Verification: acceptance `e2e/offline-launch.slow.spec.ts::with the network off, Home is interactive within 2 s of launch` (opt-in, `npm run e2e:slow`; the CI part is in `e2e/offline.spec.ts::after one online visit the app launches offline at /limitflash/ and opens every screen from the cache`)

### SPEC-04: Offline, every registered screen and the chart data load from the cache with no failed request
- Verifies: AC#3, DoD#1, DoD#6
- Behaviour: Given the offline page from SPEC-03 with `recordNetwork` attached before `goto`, When the test loops
  over each link in `navigation "Activities"` (at least 1):
  - it clicks the link,
  - expects the URL to be `APP_URL + <href>` (e.g. `…/limitflash/#/basic`),
  - expects the "Back to Home" link and one visible `h1`,
  - clicks "Back to Home" and expects Home.
  Then it opens "Basic drill", picks "Premium", and the `status` text matches
  `/^(Correct|Acceptable|Wrong|Wrong — Major)$/`. A grade needs the bundled chart. Finally:
  - `failed` is `[]`,
  - `notFromWorker` is `[]`,
  - at least one request was made,
  - every request URL starts with `http://localhost:4173/limitflash/`.
- Verification: acceptance `e2e/offline.spec.ts::after one online visit the app launches offline at /limitflash/ and opens every screen from the cache`

### SPEC-05: A new build replaces the old cache
- Verifies: AC#1, DoD#1
- Behaviour: Given the rendered worker with version `v1` loaded in a fake scope, where `caches.keys()` is
  `['limitflash-precache-old', 'limitflash-precache-v1', 'other-cache']`:
  - When `install` fires, Then `caches.open` is called with `'limitflash-precache-v1'` and `addAll` gets one
    `Request` per listed file, in order, each with `url` under `http://localhost:4173/limitflash/` and
    `cache: 'reload'`.
  - When `activate` fires, Then `caches.delete` is called exactly once, with `'limitflash-precache-old'`, and
    `clients.claim` once.
  - `skipWaiting` is never called: not on `install`, not on `activate`, and the rendered worker source contains
    no `skipWaiting` at all, so an open page is never switched to a new build (pins D-2, Q-1).
  - When `addAll` rejects, the `install` promise rejects.
  - Separately: `precacheVersion` is 16 hex chars, stable for the same bytes, and different after one file's bytes
    change (SPEC-08).
- Verification: unit `src/pwa/service-worker.test.ts::activate deletes older precaches only and claims the clients once` (also `::install precaches every listed file into the versioned cache, past the HTTP cache` and `::install fails when any file cannot be cached`)

### SPEC-06: Fetch routing
- Verifies: AC#3, DoD#6
- Behaviour: Given the rendered worker with files `['assets/a-1.js', 'index.html']` and scope
  `http://localhost:4173/limitflash/`:
  - When a `navigate` request for `…/limitflash/anything?x=1` arrives, Then it is answered with the cached
    `…/limitflash/index.html` and `fetch` is not called.
  - A GET for the cached `…/limitflash/assets/a-1.js` is answered from the cache, with `cache.match` called
    `{ ignoreVary: true }`.
  - An uncached same-origin GET falls back to `fetch(request)`.
  - A POST, and a GET to `https://example.com/…`, get no `respondWith`.
- Verification: unit `src/pwa/service-worker.test.ts::answers a navigation with the cached index.html` (also `::answers a cached asset from the cache and an uncached one from the network` and `::leaves POST and cross-origin requests alone`)

### SPEC-07: Registration only in production, with the base as scope
- Verifies: AC#4, DoD#1, DoD#3
- Behaviour: Given a host, When `registerServiceWorker` runs, Then it registers `<base>sw.js` with scope `<base>` after load, and only in production.
  - Given a fake host with `production: true`, `baseUrl: '/limitflash/'` and a container, When
    `registerServiceWorker` runs and the load listener fires, Then `register` is called once with
    `('/limitflash/sw.js', { scope: '/limitflash/' })`.
  - Before load fires, it has not been called.
  - A rejected `register` does not throw or reject.
  - With `production: false`, or `container: undefined`, `onLoad` and `register` are never called.
  - `browserServiceWorkerHost()` under happy-dom calls an `onLoad` listener at once when
    `document.readyState === 'complete'`, and returns `baseUrl` equal to `import.meta.env.BASE_URL`.
  - `src/pwa/register-service-worker.ts` is 100% line-covered, so `npm test` keeps overall ≥ 70% and
    `src/core` ≥ 90%.
- Verification: unit `src/pwa/register-service-worker.test.ts::registers <base>sw.js with scope <base> after load in production`

### SPEC-08: Plugin helpers
- Verifies: AC#1
- Behaviour: Given a temp dir with `index.html`, `assets/a-1.js`, `assets/b-2.css`, `nested/deep/c.json` and a
  stale `sw.js`:
  - `listOutputFiles` returns the four non-`sw.js` paths sorted.
  - `precacheVersion` behaves as in SPEC-05.
  - `renderServiceWorker(template, files, 'v-123')` round-trips through `readPrecacheList`, and the output contains
    `'limitflash-precache-'` and `"v-123"`.
  - A template without `/* @precache-files */ []` throws
    `service-worker template is missing marker /* @precache-files */ []`.
  - `precacheProblems(['a','x'], ['a','b'])` is `['missing from precache list: b', 'not in build output: x']`.
  - `precachePlugin()` has `name 'limitflash-precache'`, `apply 'build'` and `enforce 'post'`.
  - Calling its `configResolved` then `closeBundle()` on the temp dir (with `root` = repo root) writes a `sw.js`
    whose list equals `listOutputFiles(dir)`.
  - `closeBundle(new Error())` writes nothing.
- Verification: unit `tests/tooling/precache-plugin.test.ts::lists every output file except the root sw.js, sorted, as POSIX paths`

### SPEC-09: Gates, coverage and no UI change
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#8
- Behaviour: Given the change:
  - `npm run lint` and `npm run typecheck` exit 0 with zero warnings.
  - `npm test` exits 0 with the coverage thresholds met (31 files).
  - `npm run test:tooling` exits 0 (9 files).
  - `npm run e2e` reports 56 passed / 18 skipped.
  - `git diff --stat 672cf52 -- src/ui e2e/layout-sweep.spec.ts e2e/support/layout.ts e2e/support/axe.ts` prints
    nothing. No screen, state or control changed, so the axe scan, layout sweep and 44 px checks need no new entry
    and still pass inside `npm run e2e`.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling && npm run e2e && git diff --stat 672cf52 -- src/ui e2e/layout-sweep.spec.ts e2e/support/layout.ts e2e/support/axe.ts`

### SPEC-10: README documents offline use
- Verifies: DoD#7
- Behaviour: Given `README.md`, Then `## Deployment` ends with a paragraph that:
  - says the production build includes a service worker (`sw.js`, written by `tools/pwa/precache-plugin.ts`)
    that caches every built file on the first visit, so the app opens with no network afterwards;
  - says it is scoped to `/limitflash/` (open the URL with the trailing slash);
  - says a new deploy is picked up on the next launch after the one that downloads it (D-2);
  - says `npm run dev` registers no worker, and offline can be tried on `npm run preview`;
  - names `npm run e2e:slow` for the 2 s offline launch check.
  `grep -n "sw.js" README.md` and `grep -n "e2e:slow" README.md` each print at least one line in that section.
  `tests/readme.test.ts` still passes.
- Verification: command `grep -n "precache-plugin" README.md && grep -n "trailing slash" README.md && npx vitest run tests/readme.test.ts`

### SPEC-11: Live offline launch on GitHub Pages (orchestrator only, post-merge)
- Verifies: AC#2, AC#4
- Behaviour: Given the merge has deployed (main CI green through `deployed-smoke`), When the orchestrator runs the
  script below from the repo root with `LIVE_URL=https://gregswhiteaz.github.io/limitflash/`, Then it prints one
  JSON line per browser (chromium, webkit), each with:
  - `scope` `https://gregswhiteaz.github.io/limitflash/`,
  - `script` `https://gregswhiteaz.github.io/limitflash/sw.js`,
  - `offlineHomeMs` ≤ 2000,
  - `failed` `[]`.
  It must exit 0. Script (save to the scratchpad as `live-offline.mjs`; it was dry-run against a local preview of
  the prototype with both browsers green):
  ```js
  import { chromium, webkit } from 'playwright';
  const url = process.env.LIVE_URL;
  for (const type of [chromium, webkit]) {
    const browser = await type.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(url);
    const control = await page.evaluate(async () => {
      const c = navigator.serviceWorker; const r = await c.ready;
      if (c.controller === null) await new Promise((res) => c.addEventListener('controllerchange', res, { once: true }));
      return { scope: r.scope, script: c.controller?.scriptURL };
    });
    await page.close();
    await context.setOffline(true);
    const off = await context.newPage();
    const failed = [];
    off.on('requestfailed', (q) => failed.push(q.url()));
    const t0 = Date.now();
    await off.goto(url);
    await off.getByRole('link', { name: 'Basic drill' }).waitFor({ timeout: 5000 });
    console.log(JSON.stringify({ browser: type.name(), ...control, offlineHomeMs: Date.now() - t0, failed }));
    await browser.close();
  }
  ```
- Verification: manual `cd /Users/gregwhite/Documents/claudeworkspaces/limitflash && LIVE_URL=https://gregswhiteaz.github.io/limitflash/ node --input-type=module -e "$(cat <scratchpad>/live-offline.mjs)"` (orchestrator only, after merge; not run by the builder or the Judge)

## 7. Edge cases
- First visit interrupted before install finishes (network drops mid-precache): `addAll` rejects, no worker
  activates, and the next online visit retries (SPEC-05 "install fails"). Offline launch is only promised after a
  finished first visit (AC wording).
- New deploy while the app is open: the new worker waits; the old cache keeps serving a consistent old build
  until the next launch (D-2, SPEC-05). Two builds are never mixed (`cache: 'reload'`, one cache per version).
- A deploy where one file 404s during install (CDN propagation): install fails and the old worker and cache stay
  (SPEC-05).
- Unchanged rebuild: same version, same `sw.js`, no reinstall (A-2, SPEC-08 "stable for the same bytes").
- Browser without service workers or in private mode: `container` undefined or `register` rejects; the app works
  online and nothing is shown (SPEC-07, A-4).
- `/limitflash` without the slash: out of scope (A-5).
- Deep link offline (`/limitflash/#/basic`): the navigation is to `/limitflash/`, answered with `index.html`
  (SPEC-06). The prototype opened it offline in a new page in both browsers.
- Dev server: no registration, no `sw.js` built (SPEC-07, `apply: 'build'`).
- Stale caches between e2e tests: N/A. Each Playwright test has a fresh context, and specs other than the two
  offline ones block workers (D-4).
- Concurrency and permissions: N/A. There is no shared mutable state beyond Cache Storage, which the browser
  serialises.

## 8. Security considerations
- Trust boundary: the worker intercepts only same-origin GET requests inside `/limitflash/`. Cross-origin and
  non-GET requests pass through untouched (SPEC-06). It caches only files from its own build list, so there is no
  cache poisoning from arbitrary URLs.
- Shared origin: every `gregswhiteaz.github.io` project site shares the origin. A-1's unique prefix stops one app
  deleting another's cache. The `/limitflash/` scope stops this worker controlling other sites' pages.
- No new request to another origin (DoD#6): the worker fetches only `new URL(file, scope)` for listed files, and
  SPEC-04 asserts every request in the offline journey is under `/limitflash/`.
  `grep -nE "https?://" src/pwa/service-worker.js src/pwa/register-service-worker.ts tools/pwa/precache-plugin.ts`
  prints nothing (dry-run on the prototype: exit 1, no output).
- CSP for TASK-2.8 (to note on that task):
  - Registering `/limitflash/sw.js` needs `worker-src 'self'`, or `script-src 'self'` as the fallback when
    `worker-src` and `child-src` are absent.
  - The worker's own fetches are not governed by the page's `connect-src`.
  - No inline script is added.
  - The CSP plugin must rewrite `index.html` before `precachePlugin`'s `closeBundle` hashes it. It does if it
    uses `transformIndexHtml` (§5 Ordering).
- Permanence: D-3 / Q-2. `sw.js` is never deleted or renamed; retiring it means shipping a self-unregistering
  `sw.js` at the same URL.
- Secrets, auth, injection, logging and randomness: N/A.
- New dependencies: none.

## 9. Non-functional
- Offline launch: Home interactive ≤ 2000 ms in Chromium and WebKit (REQ-045.2), measured by SPEC-03's slow spec
  (prototype 57–77 ms) and live by SPEC-11.
- Footprint: `sw.js` is about 3 KB. The precache is the build (about 300 KB raw today, mostly the JS bundle with
  the chart).
- CI cost: +2 e2e test runs (one journey × two 375×667 projects, about 0.5 s each). No new job.

## 10. Test plan
- Test command: `npm test && npm run test:tooling && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview` then open `http://localhost:4173/limitflash/`, reload once,
  switch the browser offline (DevTools → Network → Offline), and reload: Home appears and Basic drill grades.
  Timing: `npm run e2e:slow`.
- New tests:
  - `e2e/offline.spec.ts` → SPEC-01, 02, 03 (CI part), 04. One test, the only new CI e2e journey.
  - `e2e/offline-launch.slow.spec.ts` → SPEC-03 (2 s bound, opt-in).
  - `src/pwa/service-worker.test.ts` → SPEC-05, 06.
  - `src/pwa/register-service-worker.test.ts` → SPEC-07.
  - `tests/tooling/precache-plugin.test.ts` → SPEC-08.
- Expected runner summaries:
  - `npm test`: 31 files.
  - `npm run test:tooling`: 9 files.
  - `npm run e2e`: 56 passed / 18 skipped.
  - `npm run e2e:slow`: 2 passed.
- Builder mutant check (expected outcomes dry-run in §3). Each must make `e2e/offline.spec.ts` fail; revert
  after:
  - drop the `registerServiceWorker(...)` call;
  - filter `.css` out of `listOutputFiles`;
  - remove the navigate → `index.html` mapping.
  - Separately: change activate's filter to `name !== CACHE`, which must fail SPEC-05.
- End-to-end scenario for the Judge:
  - `npm run e2e -- e2e/offline.spec.ts` and `npm run e2e:slow`.
  - Then by hand on `npm run preview`: visit `/limitflash/`, go offline in DevTools, reload, open Basic drill and
    pick an answer.
- Orchestrator only, post-merge: SPEC-11 against the live site.

## 11. Open questions
None. Q-1 and Q-2 were auto-accepted in autopilot with the recommended options (see D-2, D-3 and
`doit/TASK-2.4/qa.md`); neither is a user decision. Q-2 (permanent worker URL) is flagged for user review.

## 12. Clarifications log
See `doit/TASK-2.4/qa.md`.
