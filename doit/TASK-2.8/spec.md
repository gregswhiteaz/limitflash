# Spec: TASK-2.8 — Block every request to another origin

Status: READY (approved 2026-12-07)
Task: TASK-2.8 · Parent/epic: TASK-2 · Requirements: REQ-049 (049.1, 049.2) · Dream: limit-flash

## 1. Summary
The production build's `index.html` gets a meta Content-Security-Policy that allows only the app's own origin
(GitHub Pages cannot send headers). It is injected by a build-only Vite plugin before the precache plugin hashes
the output, so the cached `index.html` carries it too. Tests prove the policy text, that the browser blocks and
reports cross-origin fetch/script/image loads, that Home and every route-table screen request only the app's
origin, and that the build output holds no third-party or tracking URL.

## 2. Scope
- In scope: `tools/privacy/csp-plugin.ts` (port of TLH's plugin), registering it in `vite.config.ts`, one
  e2e privacy file, one build-scan vitest file plus plugin unit tests, the Playwright CSP switch for existing
  specs (Q-2), one additive deployed check (Q-3), README paragraph.
- Not doing:
  - Any change under `src/`. The only React inline style (`src/ui/TableDiagram.tsx:51`) needs no change (§3).
  - HTTP-header CSP, `frame-ancestors`, `report-uri` / `report-to` (meta CSP ignores them; a report endpoint
    would itself be a request to another origin).
  - A CSP in the dev server (`apply: 'build'` only; Vite HMR needs inline scripts and `<style>`).
  - New layout-sweep states, a new deployed-smoke CI step, CI scripts, new dependencies.
  - Editing any locked test, except the additive `e2e/deployed.spec.ts` block if Q-3 = A.
- Scope budget: files=10, lines=380

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | "A CSP violation is reported" = the document fires `securitypolicyviolation` (the browser also logs a console error). No reporting endpoint. | yes | A meta CSP can't use `report-uri`; an endpoint would break REQ-049.1. Probe: both browsers fire the event for connect-src, script-src-elem and img-src. | Console-message matching (wording differs per browser). |
| A-2 | The foreign probe origin is `http://third-party.invalid`, fulfilled by `context.route` (probe.js sets `window.__probeRan = true`; probe.json with `access-control-allow-origin: *`; probe.gif a 1×1 GIF). A negative control in a `bypassCSP: true` context shows all three succeed, so the probe can fail. | yes | `.invalid` never resolves (RFC 2606); no real network. | A second local server as the foreign origin. |
| A-3 | "Every screen registered in the route table" = Home plus every entry of `ROUTES` (`src/ui/routes.ts:20-27`), imported by the spec so future routes are covered automatically. The "stub screens" clause is already met by the sweep's `Home with seven stub activities` state (`e2e/layout-sweep.spec.ts:598`), whose origin check runs at `e2e/layout-sweep.spec.ts:2211-2213`. | yes | All six activities are real screens now; the stub fixture is `setContent` HTML, not served files. | Visiting the stub fixture again in the privacy spec (duplicate). |
| A-4 | Bundle URLs that are strings, never loads, are allowed: host `www.w3.org` (XML/SVG/MathML/XLink namespaces) and the prefix `https://react.dev/errors/` (React error text). Dry run of today's build found exactly these. Every other `https?://` URL fails. | yes | Same rule as TLH TASK-13.5 A-11; AC#4 targets loads. | Stripping them (needs patching React). |
| A-5 | The build-scan vitest file runs in the normal group (`npm test`, every push), not tooling: a `src/` change can add a font or tracker URL without touching a tooling path (`.github/workflows/tooling.yml:4-17`). A production build takes ~0.3 s here. | yes | AC#4 must hold on every push. | `tests/tooling/` (only runs on tooling changes). |
| A-6 | The privacy journey answers one Basic drill card on the way (Premium, Continue) so a storage write happens under the recorder; full decks are already origin-checked by the sweep's deck states (`Deck complete`, `Deck summary…`). | yes | REQ-049 fit says "during a deck"; the sweep already records every deck state. | Play a full 10-card deck (slower, duplicate). |

## 3. Current system
- Vite 8 + React 19, `base: '/limitflash/'` (`vite.config.ts:30`); plugins `react(), installPlugin(), precachePlugin()` (`vite.config.ts:31`).
- `precachePlugin` (`tools/pwa/precache-plugin.ts:66-86`) lists and hashes files from disk in `closeBundle`, so
  anything done in `transformIndexHtml` is inside the hash and the cached copy. `installPlugin` appends the
  manifest and apple-touch-icon links via `transformIndexHtml` (`tools/pwa/install-plugin.ts:41-47`).
- Source `index.html:4` has the single `<meta charset="UTF-8" />` anchor.
- Service worker ignores other origins (`src/pwa/service-worker.js:69`); registered at `${BASE_URL}sw.js` (`src/pwa/register-service-worker.ts:15`).
- Inline styles: the only `style={…}` in `src/` is `src/ui/TableDiagram.tsx:51`. React DOM sets styles through
  CSSOM (`style[name] = value`, `node_modules/react-dom/cjs/react-dom-client.production.js:1439-1455`), which
  CSP `style-src` does not govern. No `<style>` elements, `setAttribute('style')` or `cssText` in `src/`; SVG
  in `PlayingCard`, `DeckChart`, `TierGrid` uses presentation attributes only. **No `'unsafe-inline'` is needed.**
- Dry run (built app + the D-1 policy injected, Chromium and WebKit 375×667): opening Home, every route,
  `#/resume` and an Advanced card with the table diagram fired **zero** `securitypolicyviolation` events; the seat
  `style` was applied (`left: 87.4%; top: 56.9%`). A cross-origin fetch, `<script src>` and `<img src>` were each
  blocked with one event (`connect-src`, `script-src-elem`, `img-src`). Note: Chromium still emits Playwright
  `request` events for CSP-blocked script/img loads, so the request recorder (AC#3) and the probe (AC#2) must
  use separate pages/contexts.
- Running the whole existing e2e suite (375×667, both browsers) against that CSP build with CSP enforced:
  194 pass, 8 fail (4 tests × 2 browsers), all from test-injected inline content, none from the app:
  - `e2e/hole-cards.spec.ts:103-105` `setContent` with inline `<style>` after `goto('/')` (owner TASK-4.3)
  - `e2e/layout-sweep.spec.ts:564` and `:774` `addStyleTag` after `goto('/')` (states `Home, Start here`,
    `Learn, lesson 1 completed`; sweep owners TASK-2.1 … TASK-8.4)
  - `e2e/storage-restart.spec.ts:60` `addScriptTag({ content })` (owner TASK-2.5)
  With `use.bypassCSP: true` all 8 pass (including `launchPersistentContext` in storage-restart). → Q-2.
- Request recording already exists: `recordRequestOrigins` / `expectOnlyOrigin` (`e2e/support/layout.ts:136-147`),
  run for every sweep state (`e2e/layout-sweep.spec.ts:2211-2213`), plus `e2e/smoke.spec.ts:29-37` and
  `e2e/pages-base-path.spec.ts:11-28`.
- Deployed smoke: CI runs exactly `npx playwright test e2e/deployed.spec.ts --project=chromium-375x667` with
  `DEPLOYED_URL` (`.github/workflows/ci.yml` deployed-smoke job), and that command is pinned by
  `tests/tooling/workflows.test.ts:158` (owners TASK-1.1, TASK-1.14, TASK-2.2). So any post-deploy CSP check
  must live in `e2e/deployed.spec.ts` (owner TASK-2.2). → Q-3.
- Tooling sandbox copies `tools/pwa` but not `tools/privacy` (`tests/tooling/support/sandbox.ts:47`); it copies
  `vite.config.ts`, so the new import needs that dir added (unlocked support file).
- Tests: `npm test` = vitest `src/**` and `tests/**` minus tooling/slow (`vite.config.ts:22-25`); e2e projects
  in `playwright.config.ts:13-34`; `webServer` builds and previews the production build on 4173 (`playwright.config.ts:46-54`).
- Existing code to reuse:
  - `/Users/gregwhite/Documents/claudeworkspaces/limitholdem/tools/privacy/csp-plugin.ts` → `injectCsp` and `cspPlugin` shape (port; drop the `enabled` switch if Q-2 = A).
  - `/Users/gregwhite/Documents/claudeworkspaces/limitholdem/tests/privacy/privacy-build.acceptance.test.ts` → `parsePolicy`, `decodeEntities`, `scanBuildFile`, `scanPackage`, tracking regexes, build-in-tmp with `NODE_ENV` deleted.
  - `tools/pwa/precache-plugin.ts` → `listOutputFiles`, `precacheVersion`, `readPrecacheList`.
  - `e2e/support/layout.ts` → `recordRequestOrigins`, `expectOnlyOrigin`.
  - `src/ui/routes.ts` → `ROUTES`, `hrefFor`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Policy (exact string, `CONTENT_SECURITY_POLICY`): `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'` | See Q-1. | Four AC directives explicit; worker/manifest per TASK-2.3/2.4 notes; no `data:` (build has no data-URI images/CSS); no `'unsafe-inline'` (§3). | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | `injectCsp(html)` puts `<meta http-equiv="Content-Security-Policy" content="<policy>" />` on the line directly after the single `<meta charset="UTF-8" />` (4-space indent, literal single quotes, no entities); throws `Error('index.html must contain exactly one <meta charset="UTF-8" /> to anchor the Content-Security-Policy')` when the anchor count ≠ 1. | Vite tag descriptor `head-prepend` (lands before charset and escapes `'` — TLH dry run). | Charset stays first; meta precedes every `<script>`/`<link>`; fails loud rather than shipping without CSP. | no | n/a |
| D-3 | `cspPlugin()` has `name: 'limitflash-csp'`, `apply: 'build'`, and injects in `transformIndexHtml`; listed in `vite.config.ts` before `precachePlugin()`. Never `closeBundle`/post-write. | Post-write rewrite of `dist/index.html` (misses the precache hash). | TASK-2.4 note: the precache version must match the deployed HTML. | no | n/a |
| D-4 | How existing specs that inject inline content coexist with the CSP. | See Q-2. | | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-5 | Post-deploy proof. | See Q-3. | | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-6 | No new dependency. | — | REQ-049. | no | n/a |

## 5. Design

### Files to create / modify
- `tools/privacy/csp-plugin.ts` — new: `CONTENT_SECURITY_POLICY`, `injectCsp`, `cspPlugin`.
- `vite.config.ts` — add `cspPlugin()` before `precachePlugin()` with a one-line comment (D-3).
- `playwright.config.ts` — Q-2 option A: add `bypassCSP: true` to top-level `use`, comment naming the four injecting specs and that only `e2e/privacy.spec.ts` (and the deployed block) turn it off.
- `tests/tooling/support/sandbox.ts` — add `'tools/privacy'` to `SANDBOX_DIRS`.
- `tests/privacy/csp-plugin.test.ts` — new unit tests (SPEC-05).
- `tests/privacy/privacy-build.acceptance.test.ts` — new: build once to a tmp dir; AC#1, AC#4, precache (SPEC-01, 04, 06).
- `e2e/privacy.spec.ts` — new, this story's one journey file: two tests (SPEC-02, SPEC-03).
- `e2e/deployed.spec.ts` — Q-3 option A: one additive `test.describe` block (SPEC-07). Re-pin owner TASK-2.2.
- `README.md` — "Privacy" paragraph under Deployment.

### Components, interfaces and data
- `export const CONTENT_SECURITY_POLICY: string` (D-1).
- `export function injectCsp(html: string): string` (D-2).
- `export function cspPlugin(): Plugin` (D-3). If Q-2 = B, signature becomes `cspPlugin({ enabled }: { enabled: boolean })` with `enabled = process.env.LIMITFLASH_E2E_NO_CSP !== '1'`.

### Rules and algorithms
- Policy parse (tests): decode `&#39; &apos; &quot; &amp;`, split on `;`, trim, drop empty, `name sources…`.
- Build scan: files = `listOutputFiles(outDir)` + `sw.js`, filtered to `.js .css .html .webmanifest`; for each,
  `TRACKING_CODE` match → finding; each `/https?:\/\/[^\s"'`)<>\\]+/g` URL not allowed by A-4 → finding.
  `package.json` deps+devDeps names checked against `TRACKING_PACKAGE`. Regexes as in TLH test lines 17-20.
- Example: today's bundle URLs `http://www.w3.org/2000/svg` (allowed), `https://react.dev/errors/` (allowed);
  `fetch("https://cdn.example.com/x.js")` → `third-party URL https://cdn.example.com/x.js in probe.js`.

### Error handling and configuration
- Missing/duplicate charset anchor → build fails with the D-2 message. No runtime configuration.

## 6. Behaviour specification

### SPEC-01: Built index.html carries the same-origin CSP
- Verifies: AC#1, DoD#1
- Behaviour: Given `npm run build -- --outDir <tmp> --emptyOutDir` (env without `NODE_ENV`), When `<tmp>/index.html` is read, Then it has exactly one `<meta http-equiv="Content-Security-Policy" content="…">`, its decoded content equals `CONTENT_SECURITY_POLICY`, `script-src`, `style-src`, `img-src`, `connect-src`, `default-src` and `worker-src` each parse to exactly `["'self'"]`, no source in any directive matches `/'unsafe-inline'|'unsafe-eval'|data:|blob:|\*|https?:/`, and the meta's index is before the first `<script` and the first `<link`.
- Verification: acceptance `tests/privacy/privacy-build.acceptance.test.ts::the built index.html Content-Security-Policy allows only 'self' for scripts, styles, images and connections`

### SPEC-02: The browser blocks and reports cross-origin loads
- Verifies: AC#2, DoD#1
- Behaviour: Given `test.use({ bypassCSP: false })`, the A-2 routes on the context, and an init script collecting `securitypolicyviolation` events as `{ effectiveDirective, blockedURI }`, When the page opens `/limitflash/`, waits for the `LimitFlash` h1, then in one `page.evaluate` runs `fetch('http://third-party.invalid/probe.json')`, appends `<script src="http://third-party.invalid/probe.js">` and `<img src="http://third-party.invalid/probe.gif">` and waits for both elements' load/error, Then the fetch rejects with a `TypeError`, `window.__probeRan` is undefined, the image's `naturalWidth` is 0, and the sorted effective directives of the events are exactly `['connect-src', 'img-src', 'script-src-elem']`, each `blockedURI` starting `http://third-party.invalid/`. And in a new context with `bypassCSP: true` and the same routes, the same probe resolves the fetch with status 200, sets `window.__probeRan === true`, gives `naturalWidth` 1, and records zero events (negative control).
- Verification: acceptance `e2e/privacy.spec.ts::a page script's fetch, script and image from another origin are blocked with a CSP violation each`

### SPEC-03: Home and every route-table screen request only the app's origin, with no CSP violation
- Verifies: AC#3, DoD#6, DoD#1
- Behaviour: Given `test.use({ bypassCSP: false, serviceWorkers: 'allow' })`, `context.on('request')` recording every URL from before the first navigation, and the violation collector, When the learner opens `/limitflash/`, then for each `ROUTES` entry in `homeEntries` order clicks its Home link, sees an h1 whose text is the entry's label (Learn screen: `Learn`), on Basic drill answers `Premium` then `Continue` (A-6), then follows `Back to Home`, Then the recorded list is non-empty, every URL's origin is `http://localhost:4173` (checked with `expectOnlyOrigin`), every URL's pathname starts with `/limitflash/`, and zero `securitypolicyviolation` events were recorded on any page.
- Verification: acceptance `e2e/privacy.spec.ts::Home and every route-table screen request only the app's own origin with no CSP violation`

### SPEC-04: The build output has no third-party, analytics, tracking or font URL
- Verifies: AC#4, DoD#6
- Behaviour: Given the SPEC-01 build and `package.json`, When every `.js .css .html .webmanifest` output file plus `sw.js` is scanned (§5 rules), Then at least one `.js` file and `sw.js` were scanned, the findings list is `[]`, and `scanPackage(package.json)` is `[]`. And the scanners can fail: `scanBuildFile('probe.js', 'fetch("https://cdn.example.com/x.js")')` returns `['third-party URL https://cdn.example.com/x.js in probe.js']`, a CSS probe `@import url(https://fonts.googleapis.com/css2?family=Inter)` yields one third-party URL finding, `gtag(` yields a tracking finding, and `scanPackage({ dependencies: { '@sentry/browser': '1.0.0' } })` returns `['tracking package @sentry/browser']`.
- Verification: acceptance `tests/privacy/privacy-build.acceptance.test.ts::the build and package.json carry no tracking library and no third-party URL`

### SPEC-05: injectCsp and the plugin
- Verifies: AC#1, DoD#3
- Behaviour: Given the source `index.html`, When `injectCsp` runs, Then the line after the charset meta is exactly `    <meta http-equiv="Content-Security-Policy" content="<D-1 policy>" />` and removing that line gives back the input; with zero or two charset metas it throws the D-2 message; `cspPlugin()` has `name: 'limitflash-csp'`, `apply: 'build'`, and its `transformIndexHtml(html)` equals `injectCsp(html)`.
- Verification: unit `tests/privacy/csp-plugin.test.ts::injectCsp adds the CSP meta right after the charset meta and changes nothing else` (also `::injectCsp throws without exactly one charset meta`, `::cspPlugin runs at build time and injects the policy`)

### SPEC-06: The precached index.html is the CSP one
- Verifies: AC#1
- Behaviour: Given the SPEC-01 build, When `sw.js` is read, Then `readPrecacheList(sw)` contains `index.html`, `<tmp>/index.html` contains the SPEC-05 meta line, and the `PRECACHE_VERSION` in `sw.js` equals `precacheVersion(outDir, listOutputFiles(outDir))`.
- Verification: acceptance `tests/privacy/privacy-build.acceptance.test.ts::the service worker precaches the CSP index.html`

### SPEC-07: The deployed site enforces the CSP (Q-3 option A)
- Verifies: AC#2
- Behaviour: Given `DEPLOYED_URL` and a `test.describe` with `test.use({ bypassCSP: false })`, When the page loads `DEPLOYED_URL` (retried inside `toPass({ timeout: 60_000 })` for CDN propagation) and a page script runs `fetch('http://third-party.invalid/probe.json')`, Then the page's CSP meta content equals `CONTENT_SECURITY_POLICY` (imported from `tools/privacy/csp-plugin`), the fetch rejects with a `TypeError`, and one `securitypolicyviolation` with effective directive `connect-src` was recorded. Skipped without `DEPLOYED_URL`, like the existing test. The existing test is unchanged.
- Verification: acceptance `e2e/deployed.spec.ts::deployed site enforces the same-origin Content-Security-Policy` (pre-merge: `npm run build && npm run preview -- --port 4173 --strictPort &` then `DEPLOYED_URL=http://localhost:4173/limitflash/ npx playwright test e2e/deployed.spec.ts --project=chromium-375x667`; post-merge: CI `deployed-smoke` job)

### SPEC-08: Existing suites stay green, screens and controls unchanged
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#8, DoD#1
- Behaviour: Given no screen, state or control changes in this story, When lint, typecheck, `npm test`, `npm run e2e` and `npm run test:tooling` run, Then all pass with zero warnings, coverage stays ≥ 90 % in `src/core/` and ≥ 70 % overall, the layout sweep (axe, touch targets, widths, drill card, per-state origin check) passes unchanged, and no locked test changes other than the Q-3 re-pin.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling`

### SPEC-09: README describes the privacy guarantee
- Verifies: DoD#7
- Behaviour: Given README Deployment, Then a "Privacy:" paragraph states the app requests only its own origin, the built `index.html` carries a meta Content-Security-Policy from `tools/privacy/csp-plugin.ts` (dev server has none), and `e2e/privacy.spec.ts` and `tests/privacy/privacy-build.acceptance.test.ts` check it; it notes Playwright's `bypassCSP` default (if Q-2 = A).
- Verification: command `grep -n "Content-Security-Policy" README.md && grep -n "e2e/privacy.spec.ts" README.md`

## 7. Edge cases
- Charset anchor missing/duplicated → SPEC-05 (build fails loud).
- CSP-blocked loads still appear as Chromium `request` events → SPEC-02 and SPEC-03 use separate pages (§3).
- Service worker serves a cached `index.html` on later launches → SPEC-06.
- Deployed site lags behind the merge (CDN) → SPEC-07 retries in `toPass`.
- Future screens or inline styles → SPEC-03 iterates `ROUTES` with CSP enforced; React `style` props are CSSOM and allowed (§3).
- Concurrency, permissions, user input: N/A (no runtime input or state added).

## 8. Security considerations
- Trust boundary: none new; the CSP narrows what page code can load. No `'unsafe-inline'`/`'unsafe-eval'`, no `data:`/`blob:` (SPEC-01).
- Meta CSP limits: no `frame-ancestors` or reporting (ignored in meta); clickjacking is out of scope (no auth, no state-changing cross-site action).
- Test-only CSP bypass (Q-2): option A keeps one production build and turns off enforcement only in the Playwright browser; option B adds an env var that can build a CSP-free bundle and must never reach `pages-build` (`.github/workflows/ci.yml`, plain `npm run build`).
- Secrets, logging, randomness, new dependencies: N/A.

## 9. Non-functional
- Build-scan vitest: one extra production build per `npm test` (~0.3 s measured; `beforeAll` timeout `}, 30_000);`).
- E2E: two new tests per 375×667 project (≈4 runs); expected < 10 s each. No extra build or server under Q-2 A.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview` then open http://localhost:4173/limitflash/ and check DevTools > Network shows only localhost:4173 and the Console shows no CSP error
- New tests: `tests/privacy/privacy-build.acceptance.test.ts` → SPEC-01, 04, 06; `tests/privacy/csp-plugin.test.ts` → SPEC-05; `e2e/privacy.spec.ts` → SPEC-02, 03; `e2e/deployed.spec.ts` (additive) → SPEC-07.
- Re-pins: `e2e/deployed.spec.ts` (owner TASK-2.2) if Q-3 = A. None under Q-2 A. Under Q-2 C: `e2e/hole-cards.spec.ts` (TASK-4.3), `e2e/layout-sweep.spec.ts` (TASK-2.1 … TASK-8.4, 19 owners), `e2e/storage-restart.spec.ts` (TASK-2.5).
- Judge scenario: `npm run e2e -- e2e/privacy.spec.ts`; then `npm run build && npm run preview`, open the site, run `fetch('https://example.com')` in the console and see the CSP error; run SPEC-07's pre-merge command.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-2.8/qa.md`.
