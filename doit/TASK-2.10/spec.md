# Spec: TASK-2.10 — Update to a new version without losing progress

Status: READY (approved 2026-12-07)
Task: TASK-2.10 · Parent/epic: TASK-2 · Requirements: REQ-053 (053.1, 053.3; 053.2 is TASK-7.10) · Dream: limit-flash

## 1. Summary
When the service worker has installed a newer build and it is waiting, Home shows "Update available" with a
Reload button. Reload asks the waiting worker to take over and reloads this tab only, into the new build. The
new build opens the stored data through the existing migration path (TASK-2.6/TASK-7.5), so answers, lesson
ticks and settings are kept. One e2e journey serves build N and then N+1 at one origin, using stock
`vite preview` servers.

## 2. Scope
- In scope:
  - `src/pwa/app-update.ts`: watches the registration, keeps an `available` flag and runs the learner's
    Reload (message → `controllerchange` → reload this tab once).
  - The service worker calls `skipWaiting()` only for the message `{ type: 'SKIP_WAITING' }` (Q-1).
  - `registerServiceWorker` passes the registration and container to a callback. `main.tsx` connects the two.
  - The `UpdateNotice` context, provider and component, rendered on Home only, under the heading (Q-3).
  - One sweep state, one e2e journey with a reusable support helper for TASK-7.10, and a README update.
- Not doing:
  - Behaviour during a deck (REQ-053.2): that is TASK-7.10. This story never reloads on its own. A
    `controllerchange` the learner did not ask for in this tab (for example, another tab picked Reload) does
    not reload this tab, so a deck in progress there is never interrupted.
  - Polling for updates, `registration.update()` timers, or checks on `visibilitychange` (A-1).
  - A "Not now"/dismiss control, a version number, a changelog or any text other than "Update available" /
    "Reload" (Q-3).
  - Any IndexedDB schema version, store or migration change. Any change to `tools/`.
  - A custom update server like TLH's `tools/e2e/update-server.ts` (D-2). New dependencies.
  - Changes to Home's snapshot, Home tests or smoke. None of them sees the notice (§3).
- Scope budget: files=19, lines=850

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Updates are found only by the browser's own checks: the soft update after each launch or navigation, and the 24 h rule. There is no app polling. | yes | A launch is when a new deploy matters. The browser already checks then and the notice appears seconds later. No extra requests. | `registration.update()` on Home mount or on `visibilitychange` |
| A-2 | Once `available` is true it stays true for the life of the page. If another tab activates N+1, Reload in this tab just reloads. | yes | The new build is still the one to load. Fewer states. | Hide the notice after a `controllerchange` from elsewhere |
| A-3 | No notice when the page has no controller (first visit). The first install is not an update. | yes | Matches AC#2 and the browser's lifecycle. A worker that installs while `controller === null` activates at once. | — |
| A-4 | The e2e "build N+1" is build N's output with `<meta name="limitflash-e2e-build" content="n1">` added to `index.html`, and `sw.js` re-rendered by the plugin's own exported functions (`listOutputFiles`, `precacheVersion`, `renderServiceWorker`). It is not a second `vite build` with different code. | yes | It is byte-for-byte what `precachePlugin` writes for that output, so the service worker sees a genuine new version. No build-time test flag in production code. The meta tag proves the new document came from N+1. | A second build with an env flag in `tools/pwa` |
| A-5 | AC#5 in e2e: build N's code is schema 2, so no served build N writes schema 1. With N+1 waiting and the notice shown, the journey rewrites the database to its version-1 shape (`answers` without `retry`, `schemaVersion: 1`). It then picks Reload, so N+1's launch runs the 1→2 step. The detailed migration proofs stay in `src/storage/migrations.acceptance.test.ts:171` and `answer-migration.acceptance.test.ts:69`. | yes | This is the real reload → `StorageGate` → `openProgressStore` → `runMigrations` path, with no test flag in production code. Build N stays idle on Home, and its connection closes itself on `versionchange` (`progress-store.ts:185-188`, TASK-2.6 A-4). | Rely on the existing vitest tests only; build N from an old git commit |
| A-6 | After each reload the journey calls `registration.update()` in the page and awaits it. The browser makes the same check itself on navigation; awaiting it makes the timing deterministic. | yes | Avoids a flaky wait on the browser's soft-update timing in WebKit. | Wait only for the browser's own check |

## 3. Current system
- Service worker template `src/pwa/service-worker.js`: cache-first from a versioned precache. `install`
  precaches with `cache: 'reload'`. `activate` deletes other `limitflash-precache-*` caches, then
  `clients.claim()` (`:39-51`). It has no `skipWaiting` (TASK-2.4 D-2: a new worker waits). A plain page reload
  does not activate a waiting worker while that tab is its client, so AC#3 needs a message-triggered
  `skipWaiting` (Q-1).
- `tools/pwa/precache-plugin.ts` renders `sw.js` from the template, with the file list and a 16-hex SHA-256
  version over the output (`precacheVersion`, `renderServiceWorker`, `listOutputFiles` are exported).
- `src/pwa/register-service-worker.ts:9-16` registers `<base>sw.js` after load in production, swallowing
  failures. It is called from `src/main.tsx:24`. Tests: `src/pwa/register-service-worker.test.ts` (happy-dom
  fakes), `src/pwa/service-worker.test.ts` (runs the rendered worker in `node:vm` with a fake `self`).
- `src/pwa/service-worker.test.ts:95` (TASK-2.4 SPEC-05, unit, not locked) asserts
  `expect(SOURCE).not.toContain('skipWaiting')`. This story must change that assertion (Q-2).
- Home `src/ui/Home.tsx:20-58`: `<h1>LimitFlash</h1>`, the rank line, optional Resume deck, the Activities
  nav. It reads React contexts with safe defaults (`LessonTicksContext`, `src/ui/lesson-ticks.tsx:12`).
  `App.tsx` renders Home only when no route matches the hash.
- Storage: `APP_SCHEMA` version 2 (`src/storage/progress-store.ts:90-136`). Step 0 creates `answers`
  (autoIncrement), `decks` (keyPath `id`), `schedules`, `lessonTicks`, `progress`, `settings` and `meta`.
  Step 1 adds `retry: false` / `schemaVersion: 2` to v1 answer records. Every launch opens through
  `StorageGate` → `openProgressStore`, which runs the due steps.
- Tests that render Home are not affected. The Home snapshot (`src/ui/palette.acceptance.test.tsx:127-158`,
  locked by TASK-2.15) renders `<Home>` with no provider and keeps only CSS rules whose selectors match that
  DOM. `Home.*.test.tsx` and `e2e/smoke.spec.ts` also see no notice: the context default is
  `available: false`, and Playwright blocks service workers outside the allow-listed specs
  (`playwright.config.ts:42-47`). New `.update-notice` rules never match default Home, so no re-pin is
  needed there.
- Playwright: every spec runs only in `chromium-375x667` and `webkit-375x667`, except smoke and the sweep
  (`playwright.config.ts:3-33`). One web server serves `npm run build && npm run preview` on 4173.
  `vite preview` serves the out dir through sirv with `dev: true`, so it reads files from disk on each request
  (`node_modules/vite/dist/node/chunks/node.js:35771-35773`). Swapping files in the served dir is therefore
  seen at once. A build takes under 1 s locally.
- Shared layout sweep `e2e/layout-sweep.spec.ts`: `SWEEP_STATES` (`:609`) runs axe, 44 px targets, no
  horizontal scroll and the origin check for every state (`:2766-2785`). Fixture pages are built with
  `screenFixtureHtml` (`e2e/support/home-fixture.ts:10`). `expectInView` is in `e2e/support/layout.ts:152`.
- Tooling CI (`.github/workflows/tooling.yml`) runs on changes to `playwright.config.ts`, `eslint.config.js`
  and `.prettierignore`. That is expected here. No `tests/tooling` file is added.
- Existing code to reuse:
  - `tools/pwa/precache-plugin.ts` → `listOutputFiles`, `precacheVersion`, `renderServiceWorker` to make N+1.
  - `e2e/support/offline.ts` → `waitForServiceWorkerControl`, `cachedUrls`.
  - `e2e/support/layout.ts` → `recordRequestOrigins`, `expectOnlyOrigin`, `expectInView`.
  - `e2e/support/home-fixture.ts` → `screenFixtureHtml` for the sweep fixture.
  - `src/core/lesson/lessons.ts:7` → lesson id `'lesson-1'`. `store-lesson-tick.ts:14` → tick value shape
    `{ lessonId, completedAt }`.
  - TLH `limitholdem/tools/e2e/update-server.ts` and `e2e/update.spec.ts` are reference only (ports per
    browser, serial mode, precache-version check). Not copied.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Update strategy: the new worker keeps waiting. Reload posts `{ type: 'SKIP_WAITING' }` to `registration.waiting`. The worker calls `skipWaiting()` for that message only. The existing `activate` claims clients. The tab that asked reloads once on `controllerchange`; other tabs never reload. | (b) `skipWaiting` on install plus `clients.claim` with no prompt; (c) no `skipWaiting`, Reload just reloads (does not load N+1 while the tab is open) | Only (a) meets AC#3 and keeps TASK-2.4 D-2 for every tab that did not ask (REQ-053.2). It is also what TASK-7.10's notes ask for. | yes | Q-1 auto-accepted (recommended) |
| D-2 | The e2e serves two stock `vite preview` servers, 4175 (chromium) and 4176 (webkit), over `dist-update/<browser>`. The journey restores build N from `dist-update/<browser>-n` and deploys N+1 in place (A-4). | TLH's custom `update-server.ts` with a deploy endpoint and its own unit tests | Lean CI: stock server, no tooling tests, one helper that TASK-7.10 can reuse. One port per browser because both 375x667 projects run in parallel. | no | n/a |
| D-3 | State flows through a page-wide `AppUpdate` store (`useSyncExternalStore`) and `UpdateNoticeContext`, whose default is `{ available: false, reload: noop }`. | Prop drilling from `main.tsx`; reading `navigator.serviceWorker` inside Home | This matches the existing context pattern. Home stays renderable server-side for fixtures and the snapshot, with no notice. | no | n/a |
| D-4 | Re-pin of TASK-2.4's `not.toContain('skipWaiting')` assertion | — | — | yes | Q-2 auto-accepted (recommended) |
| D-5 | Notice placement and persistence on Home | — | — | yes | Q-3 auto-accepted (recommended) |

## 5. Design

### Files to create / modify
- `src/pwa/app-update.ts` — new: `createAppUpdate`, `sharedAppUpdate`, structural types, `SKIP_WAITING`.
- `src/pwa/app-update.test.ts` — new: unit tests for SPEC-02, SPEC-03, SPEC-05, SPEC-07.
- `src/pwa/register-service-worker.ts` — `onRegistered(registration, container)` callback. The container type
  gains `controller` and `addEventListener`.
- `src/pwa/register-service-worker.test.ts` — fakes return a registration-like object. New callback test.
  Existing assertions kept.
- `src/pwa/service-worker.js` — `message` listener. JSDoc types (`skipWaiting`, message event). Header comment
  updated for D-1.
- `src/pwa/service-worker.test.ts` — `dispatch` passes `data`. New message test. Re-pin per Q-2.
- `src/ui/UpdateNotice.tsx` — new: `UpdateNoticeContext`, `AppUpdateProvider`, `UpdateNotice`.
- `src/ui/Home.update.acceptance.test.tsx` — new: SPEC-01, SPEC-03, SPEC-04, SPEC-07.
- `src/ui/Home.tsx` — render `<UpdateNotice />` right after `<h1>`.
- `src/ui/app.css` — `.update-notice` rules (tokens only).
- `src/main.tsx` — wrap the tree in `<AppUpdateProvider update={sharedAppUpdate()}>`. Pass
  `(registration, container) => sharedAppUpdate().watch(registration, container)` to
  `registerServiceWorker`.
- `e2e/update.spec.ts` — new: the one journey (SPEC-06).
- `e2e/support/update-builds.ts` — new: ports, dirs, `restoreBuildN`, `deployNextBuild`, `readDatabase`,
  `rewriteAsVersion1`.
- `e2e/layout-sweep.spec.ts` — one `SWEEP_STATES` entry, "Home, Update available".
- `playwright.config.ts` — two `webServer` entries (4175, 4176). The comment lists `e2e/update.spec.ts` among
  the specs that allow service workers.
- `.gitignore`, `.prettierignore`, `eslint.config.js` — ignore `dist-update`.
- `README.md` — the Offline paragraph and a Home update note (SPEC-10).

### Components, interfaces and data
`src/pwa/app-update.ts` (no DOM globals except in `sharedAppUpdate`):
```ts
export const SKIP_WAITING = 'SKIP_WAITING';
export interface UpdateWorker {
  readonly state: string;
  postMessage(message: { readonly type: typeof SKIP_WAITING }): void;
  addEventListener(type: 'statechange', listener: () => void): void;
}
export interface UpdateRegistration {
  readonly waiting: UpdateWorker | null;
  readonly installing: UpdateWorker | null;
  addEventListener(type: 'updatefound', listener: () => void): void;
}
export interface UpdateContainer {
  readonly controller: object | null;
  addEventListener(type: 'controllerchange', listener: () => void): void;
}
export interface AppUpdate {
  available(): boolean;                       // getSnapshot for useSyncExternalStore
  subscribe(listener: () => void): () => void;
  watch(registration: UpdateRegistration, container: UpdateContainer): void;
  reload(): void;                             // the learner's Reload
}
export function createAppUpdate(reloadPage: () => void): AppUpdate;
export function sharedAppUpdate(): AppUpdate; // one per page; reloadPage = () => window.location.reload()
```
`src/pwa/register-service-worker.ts`: `container.register(...)` returns `Promise<UpdateRegistration>`. The
container type is `{ register } & UpdateContainer`.
`registerServiceWorker(host, onRegistered: (r: UpdateRegistration, c: UpdateContainer) => void = () => undefined)`
calls `onRegistered(registration, container)` after `register` resolves. A rejection is still swallowed, and
`onRegistered` is not called then.

`src/ui/UpdateNotice.tsx`:
- `UpdateNoticeContext = createContext<{ available: boolean; reload: () => void }>({ available: false, reload: () => undefined })`.
- `AppUpdateProvider({ update, children })` provides
  `{ available: useSyncExternalStore(update.subscribe, update.available, () => false), reload: update.reload }`.
- `UpdateNotice()` returns `null` unless `available`. Otherwise it returns exactly
  `<div className="update-notice"><p role="status">Update available</p><button type="button" onClick={reload}>Reload</button></div>`.

CSS (`src/ui/app.css`), measured: in a worst-case Home (storage notice, Resume deck, Start here) at 375 × 667
the notice bottom is 185 px in Chromium and WebKit (203 px at 320), and Reload is 83.6 × 44:
```css
.update-notice { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 0 0 16px;
  padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); }
.update-notice p { margin: 0; font-weight: 600; }
.update-notice button { min-width: 44px; min-height: 44px; padding: 8px 16px; font: inherit; }
```

Service worker addition:
```js
onMessage('message', (event) => {
  const data = event.data;
  if (typeof data === 'object' && data !== null && data.type === 'SKIP_WAITING') event.waitUntil(sw.skipWaiting());
});
```

`e2e/support/update-builds.ts`:
- `UPDATE_PORTS = { chromium: 4175, webkit: 4176 }`, `servedDir(browser) = dist-update/<browser>`,
  `pristineDir(browser) = dist-update/<browser>-n`.
- `restoreBuildN(browser)`: `rmSync(served, { recursive, force })`, then `cpSync(pristine, served, { recursive })`.
- `deployNextBuild(browser): string`: inserts `<meta name="limitflash-e2e-build" content="n1">` right after
  the first `<head>` of `served/index.html`, and throws if there is none. Then it rewrites `served/sw.js` as
  `renderServiceWorker(read('src/pwa/service-worker.js'), files, version)`, with
  `files = listOutputFiles(served)` and `version = precacheVersion(served, files)`. Returns `version`.
- `readDatabase(page)`: raw IndexedDB dump in the page,
  `{ version, stores: Record<storeName, { keys: IDBValidKey[]; values: unknown[] }> }`.
- `rewriteAsVersion1(page, dump)`: `deleteDatabase('limitflash')`, then `open('limitflash', 1)` creating the
  step-0 layout. It puts every dumped entry back under its key (`decks` in-line). Each `answers` value is
  written as `{ ...value without retry, schemaVersion: 1 }`.

`playwright.config.ts` web servers (added after the 4173 one):
`npm run build -- --outDir dist-update/<b>-n --emptyOutDir && rm -rf dist-update/<b> && cp -R dist-update/<b>-n dist-update/<b> && npm run preview -- --outDir dist-update/<b> --port <p> --strictPort`,
with url `http://localhost:<p>/limitflash/`, `reuseExistingServer: false` and `timeout: 120_000`, for
(`chromium`, 4175) and (`webkit`, 4176).

### Rules and algorithms
`createAppUpdate(reloadPage)`. State: `available = false`, `requested = false`, `registration = null`,
`container = null`.
1. `setAvailable()`: if `available` is already true, do nothing. Otherwise set it true and call every
   subscriber once.
2. `watch(r, c)`: store `r` and `c`. If `c.controller !== null && r.waiting !== null`, call `setAvailable()`.
   `track(w)` adds a `statechange` listener to worker `w`: when `w.state === 'installed' && c.controller !== null`,
   call `setAvailable()`. Call `track(r.installing)` if it is non-null. On `updatefound`, call
   `track(r.installing)` if it is non-null. On `controllerchange`, if `requested` is true and `reloadPage` has
   not been called yet, call `reloadPage()`. Otherwise do nothing (REQ-053.2 guard).
3. `reload()`: if `requested` is true, return. Set `requested = true`. If `registration?.waiting` is non-null,
   post `{ type: 'SKIP_WAITING' }` to it, read at call time (a newer waiting worker wins). Otherwise call
   `reloadPage()` now.
Worked example: launch N (controller N), N+1 installs, `statechange` reports `installed`, available is true,
and Home shows the notice. Reload posts to N+1. N+1 activates, deletes cache N and claims. This tab gets
`controllerchange`, then `reloadPage()`, and N+1 serves the new `index.html`. A second tab gets
`controllerchange` too, but `requested` is false there, so it does not reload.

### Error handling and configuration
- `register` rejects: swallowed as today. No watch, so no notice.
- A worker that becomes `redundant` (install failed) never sets `available`.
- If `controllerchange` never arrives after the message, the tab stays as it is (no timer). The next launch
  loads N+1 (TASK-2.4 D-2).
- No configuration. Dev builds register no worker, so no notice.

## 6. Behaviour specification

### SPEC-01: Home shows the notice when an update is available
- Verifies: AC#1, DoD#1
- Behaviour: Given `<App />` at hash `''`, inside an `UpdateNoticeContext` provider with `available: true`,
  When it renders, Then the `<h1>LimitFlash</h1>` is followed directly by a `div.update-notice` holding
  `p[role=status]` with text exactly `Update available` and one `button[type=button]` with accessible name
  exactly `Reload`. The rank line and the Activities nav still render after it.
- Verification: acceptance `src/ui/Home.update.acceptance.test.tsx::Home shows Update available with a Reload button when a new version is waiting`

### SPEC-02: A waiting or newly installed worker makes the update available
- Verifies: AC#1
- Behaviour: Given `createAppUpdate(reloadPage)` and fakes:
  - (a) `controller` non-null and `waiting` non-null at `watch`: `available()` is `true` at once.
  - (b) `controller` non-null, no waiting worker; `updatefound` fires with `installing` W, then W's state
    becomes `installed` and `statechange` fires: a subscriber is called exactly once and `available()` is
    `true`. A second `statechange` (`activating`) does not call it again.
  - (c) `installing` already non-null at `watch`, reaching `installed`: `available()` is `true`.
- Verification: unit `src/pwa/app-update.test.ts::a waiting or newly installed worker under a controller makes the update available once`

### SPEC-03: No newer build, no notice
- Verifies: AC#2
- Behaviour: Given no waiting worker under a controller, Then no notice:
  - (a) Unit: `controller` null and W reaches `installed` (first visit): `available()` stays `false`, with no
    subscriber call. `controller` non-null and W reaches `redundant`: `false`. No `watch` at all: `false`.
  - (b) Acceptance: `<App />` at hash `''` with the default context (no provider), and with a provider of
    `available: false`: no `.update-notice`, no text `Update available` and no button named `Reload`.
- Verification: acceptance `src/ui/Home.update.acceptance.test.tsx::Home shows no update notice when no newer build is waiting` (also unit `src/pwa/app-update.test.ts::no update is available on a first install, a failed install or before watch`)

### SPEC-04: Reload hands control to the new build and reloads this tab once
- Verifies: AC#3
- Behaviour: Reload hands control to the waiting worker, and this tab reloads exactly once:
  - (a) Acceptance: Given the notice from SPEC-01 with a `vi.fn()` `reload`, When Reload is clicked twice,
    Then `reload` is called (the component does not guard; `AppUpdate.reload` does).
  - (b) Unit: Given `available` with waiting worker W, When `reload()` is called twice, Then
    `W.postMessage` is called exactly once with `{ type: 'SKIP_WAITING' }` and `reloadPage` is not called yet.
    When `controllerchange` fires twice, Then `reloadPage` is called exactly once. When `registration.waiting`
    has been replaced by W2 before `reload()`, the message goes to W2 only. When `waiting` is null at
    `reload()`, `reloadPage` is called at once and nothing is posted.
- Verification: unit `src/pwa/app-update.test.ts::reload posts SKIP_WAITING once to the current waiting worker and reloads once on controllerchange` (also acceptance `src/ui/Home.update.acceptance.test.tsx::picking Reload calls the update's reload`)

### SPEC-05: The worker skips waiting only when asked
- Verifies: AC#3
- Behaviour: Given the rendered worker in the existing `node:vm` harness:
  - a `message` event with `data` `{ type: 'SKIP_WAITING' }` calls `skipWaiting` exactly once and passes its
    promise to `waitUntil`;
  - `data` values `'SKIP_WAITING'`, `{ type: 'skip' }`, `null`, `undefined` and `{}` call it zero times;
  - `install` and `activate` still never call it (existing assertions kept), and the source assertion is
    re-pinned per Q-2.
- Verification: unit `src/pwa/service-worker.test.ts::message SKIP_WAITING is the only thing that calls skipWaiting`

### SPEC-06: Two builds in turn: notice, Reload into N+1, every record kept and migrated
- Verifies: AC#1, AC#2, AC#3, AC#4, AC#5, DoD#1, DoD#6
- Behaviour: In `chromium-375x667` and `webkit-375x667`, with `serviceWorkers: 'allow'`, baseURL
  `http://localhost:<UPDATE_PORTS[browser]>`, serial mode, `restoreBuildN` before the test, and every request
  origin recorded:
  1. Go to `/limitflash/`. Home is visible. `waitForServiceWorkerControl` gives `state: 'activated'`.
  2. AC#2: reload, await `registration.update()` (A-6). Home is visible, `Update available` has count 0, and
     `registration.waiting` is null.
  3. Store data with build N: Basic drill, click `Premium`, a status appears, Back to Home. Settings, check
     `30 cards`, Back to Home. Add lesson tick `{ lessonId: 'lesson-1', completedAt: 1765000000000 }` under key
     `'lesson-1'` in `lessonTicks` (raw IndexedDB).
  4. AC#1: `v1 = deployNextBuild(browser)`. Reload, await `registration.update()`. On Home,
     `getByRole('status')` with text `Update available` and button `Reload` are visible within 15 s.
     `registration.waiting` is non-null. The `limitflash-precache-*` cache names are exactly two, and one of
     them is `limitflash-precache-<v1>` (N+1 installed, N still in control). The page has no
     `meta[name="limitflash-e2e-build"]`.
  5. `before = readDatabase(page)`: version 2, `answers` has exactly 1 value with `schemaVersion: 2` and
     `retry: false`, `settings` holds deck size 30, `lessonTicks` holds the tick above.
  6. AC#5: `rewriteAsVersion1(page, before)`. `readDatabase` shows version 1 and the answer has
     `schemaVersion: 1` and no `retry`.
  7. AC#3: click Reload. `meta[name="limitflash-e2e-build"]` has `content="n1"`. Home is visible.
     `Update available` has count 0. `caches.keys()` filtered to `limitflash-precache-*` equals exactly
     `['limitflash-precache-' + v1]`. `navigator.serviceWorker.controller` is non-null.
  8. AC#4/AC#5: `after = readDatabase(page)` has version 2 and the same store names. For every store, every
     key in `before` is in `after` with a deep-equal value. `answers` has exactly as many values as `before`
     (1). Settings shows `30 cards` checked. Home shows the `Resume deck` link. Learn shows lesson 1 with its
     tick (`#lesson-tick-lesson-1` visible).
  9. DoD#6: every recorded request origin is `http://localhost:<port>`.
- Verification: acceptance `e2e/update.spec.ts::Home offers build N+1, Reload loads it, and every stored value survives the update and its migration`

### SPEC-07: Never reloads on its own; the notice is Home-only
- Verifies: AC#1, AC#3
- Behaviour: The app reloads only after this tab's Reload, and only Home shows the notice:
  - (a) Unit: Given `watch` done and `reload()` never called, When `controllerchange` fires (another tab
    picked Reload), Then `reloadPage` is not called and `available()` stays as it was. A later `reload()` with
    `waiting` null calls `reloadPage` once.
  - (b) Acceptance: Given a provider with `available: true` and `<App />` at hash `#/settings`, Then there is no
    `Update available`. When the hash changes to `''` (Back to Home), Then the notice is shown.
- Verification: unit `src/pwa/app-update.test.ts::a controllerchange the learner did not ask for never reloads the page` (also acceptance `src/ui/Home.update.acceptance.test.tsx::the update notice shows on Home only, including after returning from another screen`)

### SPEC-08: Registration hands the registration to the update watcher
- Verifies: AC#1
- Behaviour: Given `fakeHost` whose `register` resolves to registration R and whose container is C, When
  load fires, Then `onRegistered` is called once with `(R, C)` after the promise settles. When `register`
  rejects, `onRegistered` is not called and nothing is unhandled. Every existing assertion in the file stays.
- Verification: unit `src/pwa/register-service-worker.test.ts::passes the resolved registration and the container to onRegistered`

### SPEC-09: Home with the notice passes the shared layout sweep and fits 375 × 667
- Verifies: DoD#4, DoD#5, DoD#8, DoD#6
- Behaviour: A new `SWEEP_STATES` entry named `Home, Update available`. `open` uses `page.setContent(screenFixtureHtml(...))`
  of `UpdateNoticeContext.Provider` with `{ available: true, reload: () => undefined }` around
  `<Home routes={ROUTES} />`. It waits for the heading `LimitFlash`, the status `Update available` and the
  button `Reload`. The shared checks then run: axe zero violations, targets ≥ 44 × 44 (Reload included), no
  horizontal scroll at every sweep width, and the origin check. `check` calls `expectInView(page, '.update-notice button', name)`
  and `expectInView(page, 'nav[aria-label="Activities"] a', name)`. At 375 × 667, the `.update-notice` box
  bottom and the Reload box bottom are both ≤ 667 (viewport restored). No other entry changes.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Home, Update available passes the layout sweep`

### SPEC-10: README describes updating
- Verifies: DoD#7
- Behaviour: In `README.md`, the Offline paragraph (`## Deployment`) replaces "A new deploy is picked up on the
  next launch after the one that downloads it, once every LimitFlash window has closed" with text saying:
  - when a new deploy has downloaded, Home shows "Update available" with Reload;
  - Reload switches only that window to the new version;
  - other windows, and a deck in progress, are never reloaded;
  - otherwise the new version starts at the next launch once every window has closed;
  - stored progress is kept and migrated.
  It names `e2e/update.spec.ts` and the test-only servers on ports 4175/4176. `precache-plugin` and
  `trailing slash` still appear. `tests/readme.test.ts` passes.
- Verification: command `grep -n "Update available" README.md && grep -n "update.spec.ts" README.md && grep -n "precache-plugin" README.md && grep -n "trailing slash" README.md && npx vitest run tests/readme.test.ts`

### SPEC-11: Quality gates and unchanged pins
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: `npm run lint`, `npm run typecheck` and `npm test` (coverage thresholds: lines ≥ 70 overall,
  `src/core/**` ≥ 90) pass with zero warnings. `npm run e2e` passes. `src/ui/__snapshots__/home.html`,
  `src/ui/palette.acceptance.test.tsx`, `src/ui/Home.*.test.tsx`, `e2e/smoke.spec.ts`, `e2e/offline.spec.ts`
  and `tools/` are unchanged.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && git diff --exit-code 43bec9a -- src/ui/__snapshots__ src/ui/palette.acceptance.test.tsx src/ui/Home.activities.test.tsx src/ui/Home.start-here.test.tsx src/ui/Home.rank.acceptance.test.tsx e2e/smoke.spec.ts e2e/offline.spec.ts tools`

## 7. Edge cases
- First visit / no controller: no notice (SPEC-03a).
- Install fails (`redundant`): no notice (SPEC-03a).
- Double tap on Reload: one message, one reload (SPEC-04b).
- N+2 replaces the waiting N+1 before Reload: the message goes to the current waiting worker (SPEC-04b).
- Another tab picked Reload: this tab is not reloaded, and its own Reload reloads directly (SPEC-07a).
- Update found during a drill: the notice appears on return to Home (SPEC-07b). Never reloading mid-deck is
  enforced by never reloading without a click (SPEC-07a). TASK-7.10 adds the mid-deck e2e.
- Reload while offline: the waiting worker already holds its full precache, so it works. N/A as a test: the
  offline launch is TASK-2.4's.
- Stored data at an older schema: migrated on N+1's launch (SPEC-06 step 6–8). A migration failure shows
  TASK-2.6's "couldn't be loaded" screen, unchanged here.
- IndexedDB unavailable: the notice does not depend on storage. N/A.
- Dev build / no `serviceWorker` in navigator: no registration, no notice (existing register tests).

## 8. Security considerations
- Trust boundary: the `message` event into the worker. Only same-origin clients can post to it. The worker acts
  only on an object whose `type === 'SKIP_WAITING'`, ignores everything else (SPEC-05), and never reads other
  fields. The worst any same-origin script can do is activate a worker that already passed install from this
  origin. That is no privilege gain.
- Reload loops: `reloadPage` runs only after the learner's click and at most once per page (SPEC-04b,
  SPEC-07a). There is no automatic reload anywhere.
- Mixed builds: other tabs keep running N with N+1's worker. The app is one JS and one CSS bundle
  (`dist/assets`), already loaded, so nothing is fetched lazily. TASK-7.10 owns mid-deck behaviour.
- No new origin (DoD#6, checked in SPEC-06 and SPEC-09). No new dependency. No secrets. No logging. The CSP is
  unchanged (no inline script or style is added; React sets the click handler).
- The test-only servers bind localhost (the `vite preview` default). File writes are limited to
  `dist-update/`, which is git-, lint- and prettier-ignored.
- Randomness: N/A.

## 9. Non-functional
- Fit: notice bottom ≤ 625 px locally at 375 × 667 (measured 185 px worst case; CI fonts add about 15–31 px).
  The sweep asserts ≤ 667 in CI (SPEC-09). Reload is ≥ 44 × 44 (measured 83.6 × 44).
- CI: one new e2e file running in 2 projects. Two extra sub-second builds. No new CI job or workflow, and no
  tooling test.
- The notice appears within 15 s of a launch that finds N+1 (SPEC-06 step 4 timeout).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx playwright test e2e/update.spec.ts --project=chromium-375x667`
- New tests (path → SPEC ids):
  - `src/pwa/app-update.test.ts` → SPEC-02, SPEC-03, SPEC-04, SPEC-07
  - `src/ui/Home.update.acceptance.test.tsx` → SPEC-01, SPEC-03, SPEC-04, SPEC-07
  - `src/pwa/service-worker.test.ts` → SPEC-05
  - `src/pwa/register-service-worker.test.ts` → SPEC-08
  - `e2e/update.spec.ts` → SPEC-06
  - `e2e/layout-sweep.spec.ts` → SPEC-09
- End-to-end scenario for the Judge (manual, as a user):
  1. `npm run build -- --outDir dist-update/manual-n --emptyOutDir`, then copy it to `dist-update/manual`.
  2. `npm run preview -- --outDir dist-update/manual --port 4180`. Open `http://localhost:4180/limitflash/`,
     answer one Basic card and set 30 cards.
  3. Make N+1 with `deployNextBuild`'s steps (or edit `index.html` and re-render `sw.js`). Reload. "Update
     available" and Reload appear on Home.
  4. Click Reload. The page reloads once, the notice is gone, and the answer and the 30-card setting remain.

## 11. Open questions
None — Q-1 to Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-2.10/qa.md`.
