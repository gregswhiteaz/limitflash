# Spec: TASK-2.3 — Install LimitFlash as an app on my Mac and iPhone

Status: READY (approved 2026-12-06)
Task: TASK-2.3 · Parent/epic: TASK-2 · Requirements: REQ-011.1, REQ-011.2, REQ-011.3, REQ-011.4, REQ-051.2 · Dream: limit-flash

## 1. Summary
The production build gains a web app manifest (`manifest.webmanifest`) and three placeholder "LF" icons (180, 192 and
512 px). `index.html` gets a `<link rel="manifest">` and a `<link rel="apple-touch-icon">`, so Chrome on macOS can
install the app and Safari on macOS and iOS can add it to the Dock or Home Screen as a standalone app. A small
hand-written Vite plugin in `tools/pwa/` emits everything at build time, as TLH Trainer does, and uses a dependency-free
PNG writer (`node:zlib`). The manifest's `start_url`, `scope` and `id` and every URL it names come from Vite's `base`
(`/limitflash/`). TASK-2.4 (service worker) and TASK-2.11 (real logo icons) build on this plugin without rework.

## 2. Scope
- In scope:
  - `tools/pwa/app-icons.ts` (new): the "LF" placeholder renderer and a deterministic PNG encoder.
  - `tools/pwa/install-plugin.ts` (new): the Vite plugin. It emits the manifest and icons, and injects the manifest
    and apple-touch-icon links into the built `index.html`.
  - `vite.config.ts`: register `installPlugin()` after `react()`.
  - `tsconfig.json`: add `"tools"` to `include`, so typecheck covers the plugin.
  - `tests/tooling/support/sandbox.ts`: copy `tools/pwa` into the sandbox. Without it the copied `vite.config.ts`
    cannot load in the sandbox.
  - `tests/tooling/install-build.test.ts` (new, acceptance): a real production build into a temp dir, then reads the
    manifest, icons and `index.html`.
  - `tests/tooling/install-plugin.test.ts` (new, unit): renderer pixels, PNG structure, manifest from `base`, plugin
    hooks.
  - `README.md`: a short "Install as an app" paragraph under Deployment.
- Not doing:
  - No service worker, offline cache or registration code (TASK-2.4). No `src/` change.
  - No maskable icon and no logo-based icons (TASK-2.11 / REQ-055). No logo file.
  - No palette or CSS colour tokens (TASK-2.15). The icon and manifest colours are constants in
    `tools/pwa/install-plugin.ts` for now (§5).
  - No user install guide beyond the README paragraph (TASK-2.14 owns "how to set up and install").
  - No CSP (TASK-2.8).
  - No new dependency. `vite-plugin-pwa` is not used (D-1).
  - No new CI job or workflow change, no e2e spec or e2e journey, no change to any locked test (`e2e/*.spec.ts`,
    `tests/readme.test.ts`, `tests/tooling/workflows.test.ts` and the other TASK-1.1 tooling tests stay
    byte-identical).
  - No manifest in `npm run dev` (A-3).
  - No `<meta name="theme-color">`, `apple-mobile-web-app-*` meta tags, `description`, `lang`, screenshots or
    shortcuts (A-4).
  - The manual installs (DoD#1–3) are not performed or proved by the builder, the Judge or autopilot. They stay
    unticked when TASK-2.3 is Done; their proof moves to the verification-only tracker TASK-2.16 (SPEC-08).
- Scope budget: files=8, lines=400   (app-icons.ts ~75, install-plugin.ts ~65, install-build.test.ts ~130,
  install-plugin.test.ts ~100, vite.config.ts 2, tsconfig.json 1, sandbox.ts 2, README.md ~8)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The letters are block capitals drawn from five rectangles on a 20 × 20 grid (§5), not text from a font | yes | No font rasteriser or new dependency is needed, and the output is pixel-exact and testable. The icons are placeholders that TASK-2.11 replaces | Bundle a bitmap font; hand-draw a PNG and commit it |
| A-2 | Output file names are `manifest.webmanifest`, `icons/icon-192.png`, `icons/icon-512.png` and `icons/apple-touch-icon-180.png` at the root of `dist/`, without content hashes | yes | These are TLH Trainer's names (`limitholdem/tools/pwa/app-icons.ts:22-27`, `install-plugin.ts:7`). Fixed names let TASK-2.11 replace the art without changing any URL | Hashed names under `assets/` |
| A-3 | The plugin runs only for builds (`apply: 'build'`). `npm run dev` has no manifest or icons; `npm run preview` and Pages have them | yes | Same as TLH (`install-plugin.ts:46`). Install is only tried on the built site | Also serve them from the dev server |
| A-4 | The injected head tags are only `<link rel="manifest">` and `<link rel="apple-touch-icon">`. There is no `theme-color` meta and no `apple-mobile-web-app-capable` meta | yes | REQ-011.1 asks only for these. Safari 17+ and iOS honour the manifest's `display: standalone`. A `theme-color` meta would tint Safari's tab bar while the page is still unstyled white (TASK-2.15 brings the palette) | Add `theme-color` together with TASK-2.15 |
| A-5 | `id` is set explicitly to `/limitflash/`, the same value as `start_url` | yes (if changed later, an already installed app counts as a different app) | Browsers fall back to `start_url` when `id` is missing, so this pins today's default and makes the identity explicit | Omit `id` |
| A-6 | `short_name` is `LimitFlash`, the same as `name` | yes | It is 10 characters and fits under an iOS Home Screen icon. REQ-011.1 names the app "LimitFlash" | A shorter label such as "LFlash" |
| A-7 | Manifest icons have `purpose: "any"` and `type: "image/png"`. The 180 px icon is linked only from `index.html` and is not listed in the manifest | yes | This matches TLH (`install-plugin.ts:22-27`) and REQ-011.1 (192 and 512 in the manifest, 180 as the Apple touch icon) | List the 180 px icon in the manifest too |
| A-8 | Chrome on macOS offers Install without a service worker. Current Chrome dropped the fetch-handler requirement from its install criteria. If the manual check (DoD#1) finds no Install offer, DoD#1 is re-checked after TASK-2.4 ships, and the gap is recorded in the story | yes | REQ-011.2 is a manual check; TASK-2.4 is next in the queue | Pull a minimal service worker into this story (out of scope) |
| A-9 | The build tests live in the tooling group (`npm run test:tooling`), not in `npm test` (D-3) | yes | The Lean CI rule puts tests that spawn processes or test `tools/` in tooling. Every input of these files is on the Tooling workflow's path list | Put them in `tests/pwa/` in the normal suite, as TLH does |

## 3. Current system
- Vite 8.3.8 with `@vitejs/plugin-react` (`package.json:40,44`). `base: '/limitflash/'` is unconditional
  (`vite.config.ts:27-28`), so `config.base` is `/limitflash/` in every build.
- Test groups (`vite.config.ts:4-24`):
  - Normal `npm test` covers `src/**` and `tests/**` and excludes `tests/tooling/**` and `*.slow.test.*`. It runs
    with v8 coverage over `src/**` only (`vite.config.ts:35-44`), so `tools/` does not affect coverage.
  - `npm run test:tooling` covers only `tests/tooling/**/*.test.ts`, one file at a time, with a 180 s timeout
    (`vite.config.ts:9-15`).
- Current counts, from the runner summary at HEAD 04937f3:
  - `npm test`: 29 files, 126 tests passed.
  - `npm run test:tooling`: 6 files, 20 tests (TASK-1.14 story-doc).
- CI (`.github/workflows/ci.yml`) runs `checks`, `unit` and `e2e` on every push, then `pages-build` → `deploy` →
  `deployed-smoke` on main. `pages-build` uploads `dist/` as is (`ci.yml:85-91`), so whatever the plugin emits into
  `dist/` is deployed under `/limitflash/`.
- `.github/workflows/tooling.yml:4-18` runs the tooling group when `tools/**`, `tests/tooling/**`,
  `vite.config.ts`, `tsconfig.json`, `index.html` or `package.json` change, plus daily. Those are exactly the
  inputs of the manifest and icons.
- `e2e/pages-base-path.spec.ts:24-29,31-41` (LOCKED, TASK-2.2) records every request the page makes on the
  production build. It fails if any request is outside `http://localhost:4173/limitflash/`, returns ≥ 400 or fails.
  If a browser fetches the manifest or the apple-touch-icon during e2e, this spec already checks that it loads under
  the base with status 200. No e2e change is needed.
- `e2e/deployed.spec.ts` (LOCKED) checks only that the live Home heading shows. It does not cover the manifest.
  AC#3 on the live site gets a post-merge command check (SPEC-07). No CI change.
- `tests/tooling/support/sandbox.ts:31-46` copies a fixed file list plus `src/ui`, `src/core` and `e2e/support`
  into a temp dir, then runs `npm run lint|typecheck|test|e2e` there. `vite.config.ts` is copied, so once it imports
  `./tools/pwa/install-plugin` the sandbox must also get `tools/pwa`, or every sandbox run fails to load the config.
- `tsconfig.json:21` includes `src`, `tests`, `e2e` and root configs, but not `tools`. `eslint.config.js` lints every
  file outside its ignores (`eslint.config.js:52-63`), so `tools/` is already linted. Prettier checks everything
  outside `.prettierignore`.
- Colours: `src/ui/app.css:1` says "Layout only; colours come with the palette (TASK-2.15)". The repo defines no app
  colour. TASK-2.15 lists TLH's palette: background `#0e0f12`, text `#f2f3f5`, felt `#2F6B4F` and others.
- Home is reached at `/limitflash/` itself, because routing is hash-based (`src/ui/routes.ts:29-30`) and
  `e2e/pages-base-path.spec.ts:35` opens `/limitflash/` and sees Home. So `start_url: '/limitflash/'` opens Home.
- Existing code to reuse:
  - `limitholdem/tools/pwa/app-icons.ts:93-130` → port `pngChunk` / `encodePng` (8-bit RGB, one IDAT, filter 0 on
    every row, `node:zlib` `deflateSync` level 9 and `crc32`). It is dependency-free. Do NOT port `decodeLogo` and
    `jpeg-js`, `resizeArea` or `padSquare`: there is no logo yet.
  - `limitholdem/tools/pwa/install-plugin.ts:44-68` → the plugin shape: `apply: 'build'`, `configResolved`,
    `transformIndexHtml` returning `HtmlTagDescriptor[]`, and `generateBundle` with `this.emitFile({ type: 'asset' })`.
    Change: URLs come from `config.base`, not a hard-coded `/`.
  - `limitholdem/tests/pwa/install-build.acceptance.test.ts:37-52` → the build-into-temp-dir pattern
    (`npm run build -- --outDir <tmp> --emptyOutDir`, with `NODE_ENV` and Vitest variables removed from the env).
  - `limitholdem/tests/pwa/app-icons.test.ts:38-53,154-182` → the `pngChunks` reader and the fake `emitFile`
    context for calling plugin hooks directly.
  - `tests/tooling/support/sandbox.ts:24` `REPO_ROOT` → the repo root in the new tooling tests.
- Prototype (spec writer, outside the repo): this design built in 60 ms with Vite 8.3.8 against the real project
  root. It emitted the four files, injected
  `<link rel="manifest" href="/limitflash/manifest.webmanifest">` and
  `<link rel="apple-touch-icon" href="/limitflash/icons/apple-touch-icon-180.png">` before `</head>`, and every
  sample point in SPEC-03 matched at 180, 192 and 512 px. The PNGs were 501 B, 555 B and 2,582 B.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | A hand-written Vite plugin `installPlugin()` in `tools/pwa/install-plugin.ts`, with the icon code in `tools/pwa/app-icons.ts`, ported from TLH Trainer | `vite-plugin-pwa` (new dependency that pulls in Workbox; it would be an ask item); static files in `public/` (binary PNGs in git and a hard-coded `/limitflash/` in a JSON file) | No new dependency, proven in TLH, and about 140 lines. TASK-2.4 can add `tools/pwa/precache-plugin.ts` next to it, as TLH did (`limitholdem/vite.config.ts:14-19`): install assets are emitted in `generateBundle`, so a later `enforce: 'post'` / `closeBundle` precache step sees them in `dist/` and caches them with no change here. TASK-2.11 only swaps the renderer for logo resizing and adds a maskable entry to `ICONS` | no | n/a |
| D-2 | The head tags are injected by the plugin's `transformIndexHtml`. The source `index.html` is not edited | A literal `<link rel="apple-touch-icon" href="/limitflash/icons/…">` in `index.html`. Vite would treat the href as an asset it must resolve, and the file does not exist at that point | One owner for every install URL, all derived from `config.base`. The built `index.html` (what AC#1 checks) has the link. Prototype output in §3 | no | n/a |
| D-3 | The build acceptance test and the plugin unit test go in `tests/tooling/` (run by `npm run test:tooling` and the Tooling workflow), not in `npm test` | Normal suite (`tests/pwa/`, as TLH does). The build takes about 0.3 s, so speed is not the reason | Lean CI rule (doit SKILL.md Step 1): "Tooling tests (that spawn processes or test `tools/`, configs or `.github/`) run only when those paths change and on a daily schedule". Every input (`tools/**`, `vite.config.ts`, `index.html`, `package.json`, `tsconfig.json`) is on `tooling.yml`'s path list (`tooling.yml:4-18`), so CI re-runs the tests whenever the output could change. This story's own push touches `tools/**`, so DoD#4 ("pass in CI") is met by the Tooling run on the branch. `npm test` stays at 29 files and 126 tests | no | n/a |
| D-4 | `start_url`, `scope` and `id` are `config.base` (`/limitflash/`). Icon `src` values and head hrefs are `config.base` + file name, so they are root-relative and same-origin | Relative URLs (`./`, `icons/…`); hard-coded `/limitflash/` | One source of truth (`vite.config.ts:28`). The paths are explicit in the built file, so AC#3 reads them directly. The unit test proves the plugin follows `base` (SPEC-05) | no | n/a |
| D-5 | Icon and manifest colours: icon background felt `#2f6b4f`, "LF" lettering `#f2f3f5`, manifest `background_color` and `theme_color` `#0e0f12` | (b) icon on `#0e0f12` with `#f2f3f5` letters; (c) felt `#2f6b4f` for the icon and both manifest colours | REQ-011.4 says "the app colour" but the repo defines none (`src/ui/app.css:1`). Recommended option auto-accepted in autopilot (Q-1); not a user decision. Orchestrator preview: letters legible and distinct from TLH's icon | yes | Approved by Q-1 (auto-accepted, autopilot) |

## 5. Design

### Files to create / modify
- `tools/pwa/app-icons.ts` — new. Placeholder renderer, PNG encoder and the `ICONS` table.
- `tools/pwa/install-plugin.ts` — new. `appManifest(base)`, `installHeadTags(base)` and `installPlugin()`.
- `vite.config.ts` — `import { installPlugin } from './tools/pwa/install-plugin';` and
  `plugins: [react(), installPlugin()]`.
- `tsconfig.json` — `include` gains `"tools"`.
- `tests/tooling/support/sandbox.ts` — `SANDBOX_DIRS` gains `'tools/pwa'`, and the comment above it mentions the
  plugin.
- `tests/tooling/install-build.test.ts` — new, acceptance (SPEC-01..04).
- `tests/tooling/install-plugin.test.ts` — new, unit (SPEC-05, SPEC-06).
- `README.md` — an "Install as an app" paragraph at the end of `## Deployment` (SPEC-10).

### Components, interfaces and data
`tools/pwa/app-icons.ts` (imports only `node:zlib`; uses `Buffer` from `node:buffer`):
```ts
export interface Rgb { width: number; height: number; data: Uint8Array } // RGB, 3 bytes/pixel, row-major
export interface AppIcon { file: string; size: number; purpose: 'any' | 'apple' }
export const ICONS: readonly AppIcon[] = [
  { file: 'icons/icon-192.png', size: 192, purpose: 'any' },
  { file: 'icons/icon-512.png', size: 512, purpose: 'any' },
  { file: 'icons/apple-touch-icon-180.png', size: 180, purpose: 'apple' },
];
export const GLYPH_GRID = 20;
/** [x, y, width, height] in grid units: L stem, L foot, F stem, F top bar, F middle bar. */
export const GLYPH_RECTS: readonly (readonly [number, number, number, number])[] = [
  [3, 5, 2, 10], [3, 13, 6, 2], [11, 5, 2, 10], [11, 5, 6, 2], [11, 9, 5, 2],
];
/** A size × size image: every pixel `background`, then every GLYPH_RECTS cell `text`. Colours are '#rrggbb'. */
export function renderPlaceholder(size: number, background: string, text: string): Rgb;
/** Deterministic 8-bit RGB PNG: signature, IHDR, one IDAT (filter 0 on every row, deflate level 9), IEND. */
export function encodePng(img: Rgb): Uint8Array;
```
`renderPlaceholder` throws `Error('size must be a positive integer, got <size>')` when `size` is not a positive
integer, and `Error('colour must be #rrggbb, got <value>')` when a colour does not match `/^#[0-9a-f]{6}$/i`.

`tools/pwa/install-plugin.ts`:
```ts
export const MANIFEST_FILE = 'manifest.webmanifest';
export const APPLE_TOUCH_ICON = 'icons/apple-touch-icon-180.png';
export const ICON_BACKGROUND = '#2f6b4f';   // D-5 / Q-1
export const ICON_TEXT = '#f2f3f5';         // D-5 / Q-1
export const MANIFEST_COLOR = '#0e0f12';    // D-5 / Q-1
export function appManifest(base: string): {
  id: string; name: 'LimitFlash'; short_name: 'LimitFlash'; start_url: string; scope: string;
  display: 'standalone'; background_color: string; theme_color: string;
  icons: { src: string; sizes: string; type: 'image/png'; purpose: 'any' }[];
};
export function installHeadTags(base: string): HtmlTagDescriptor[];
export function installPlugin(): Plugin; // name 'limitflash-install', apply 'build'
```
- `appManifest('/limitflash/')` is exactly the object below. Key order as shown; written as
  `JSON.stringify(m, null, 2) + '\n'`:
  ```json
  {
    "id": "/limitflash/",
    "name": "LimitFlash",
    "short_name": "LimitFlash",
    "start_url": "/limitflash/",
    "scope": "/limitflash/",
    "display": "standalone",
    "background_color": "#0e0f12",
    "theme_color": "#0e0f12",
    "icons": [
      { "src": "/limitflash/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
      { "src": "/limitflash/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" }
    ]
  }
  ```
  `icons` is `ICONS` filtered to `purpose === 'any'`, in `ICONS` order.
- `installHeadTags(base)` returns exactly two tags, in this order, both `injectTo: 'head'`:
  `{ tag: 'link', attrs: { rel: 'manifest', href: base + MANIFEST_FILE } }` and
  `{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: base + APPLE_TOUCH_ICON } }`.
- `installPlugin()`:
  - `configResolved(config)` stores `config.base`.
  - `transformIndexHtml()` returns `installHeadTags(base)`.
  - `generateBundle()` calls `this.emitFile({ type: 'asset', fileName, source })` once for each `ICONS` entry
    (`encodePng(renderPlaceholder(size, ICON_BACKGROUND, ICON_TEXT))`) and once for `MANIFEST_FILE`.
  - It reads no file and makes no network request.

### Rules and algorithms
- Glyph rasterising: for each rect `[x, y, w, h]`, fill pixel rows `px(y) ≤ row < px(y + h)` and columns
  `px(x) ≤ col < px(x + w)`, where `px(u) = Math.round(u * size / GLYPH_GRID)`. The rects may overlap; overlapping
  cells are simply text colour.
- Worked example, `size = 20` (one pixel per unit), `#` = text, `.` = background, rows 5–14 (rows 0–4 and 15–19 are all
  background):
  ```
  ...##......######...   rows 5-6
  ...##......##.......   rows 7-8
  ...##......#####....   rows 9-10
  ...##......##.......   rows 11-12
  ...######..##.......   rows 13-14
  ```
  This is 62 text pixels. At 180 px it is 9 px per unit and 62 × 81 = 5,022 text pixels. These counts were checked
  against the prototype: 192 px gives 5,672 and 512 px gives 40,520.
- Sample points used by the tests, in grid units `(u, v)` → pixel `(Math.floor(u * size / 20), Math.floor(v * size / 20))`:
  - text: L stem (4, 10), L foot (8, 14), F stem (12, 10), F top bar (16, 6), F middle bar (15, 10)
  - background: top-left (0.5, 0.5), bottom-right (19.5, 19.5), inside the L (7, 9), between the F bars (15, 8),
    below the F middle bar (15, 13), between the letters (10, 10)

  All 11 points were checked against the prototype at 180, 192 and 512 px.

### Error handling and configuration
- Renderer argument errors: see §5 Components. They can only come from a code change and fail the build loudly.
- If `emitFile` throws, the build fails (Vite default). No other runtime errors are possible: no I/O and no input.
- No environment variables or options.

## 6. Behaviour specification

### SPEC-01: The built manifest makes LimitFlash a standalone app with 192 and 512 px icons, and index.html links the 180 px Apple touch icon
- Verifies: AC#1, DoD#4
- Behaviour: Given `npm run build -- --outDir <tmp> --emptyOutDir` run in the repo root (env without `NODE_ENV`,
  `VITEST*`, `NODE_V8_COVERAGE`, `TEST*`, `TOOLING_TESTS`, `SLOW_TESTS`) exits 0. When `<tmp>/manifest.webmanifest`
  is parsed as JSON:
  - `name === 'LimitFlash'`, `short_name === 'LimitFlash'`, `display === 'standalone'`.
  - `icons` deep-equals the two entries in §5 (`sizes` `192x192` and `512x512`, `type` `image/png`, `purpose` `any`).
  - For each icon, the file at `<tmp>/<src without the leading /limitflash/>` starts with the PNG signature
    `89 50 4E 47 0D 0A 1A 0A`, and its IHDR width × height (bytes 16–23) equals `sizes`.
  - `<tmp>/index.html` contains exactly once each of `<link rel="manifest" href="/limitflash/manifest.webmanifest">`
    and `<link rel="apple-touch-icon" href="/limitflash/icons/apple-touch-icon-180.png">`, both before `</head>`.
  - `<tmp>/icons/apple-touch-icon-180.png`'s IHDR is 180 × 180.
- Verification: acceptance `tests/tooling/install-build.test.ts::the built manifest names LimitFlash, is standalone and lists 192 and 512 px icons, and index.html links the 180 px apple-touch-icon`

### SPEC-02: Every icon the build names exists, and the icon files are exactly 180, 192 and 512 px
- Verifies: AC#2, DoD#4
- Behaviour: Given the same build. When the icon URLs are collected (every manifest `icons[].src`, plus every `href`
  of `<link rel="apple-touch-icon">`, `<link rel="icon">` and `<link rel="manifest">` in `index.html`):
  - each URL starts with `/limitflash/` and the file it names exists in `<tmp>`;
  - the PNG files under `<tmp>/icons/` are exactly `apple-touch-icon-180.png`, `icon-192.png`, `icon-512.png`
    (sorted);
  - their IHDR sizes are exactly 180 × 180, 192 × 192 and 512 × 512.
- Verification: acceptance `tests/tooling/install-build.test.ts::every icon the manifest or index.html names exists and the icons are exactly 180, 192 and 512 px`

### SPEC-03: Each built icon shows "LF" in the text colour on the app colour
- Verifies: AC#2, DoD#4
- Behaviour: Given the same build. When each of the three icon PNGs is decoded (IHDR bit depth 8, colour type 2;
  IDAT chunks concatenated and inflated; every row's filter byte is 0):
  - the set of distinct pixel colours is exactly `{ICON_BACKGROUND, ICON_TEXT}` (`{#2f6b4f, #f2f3f5}` with the
    recommended Q-1 answer);
  - the five text sample points in §5 are `ICON_TEXT`;
  - the six background sample points are `ICON_BACKGROUND`.

  The expected colours are written as literals in the test, not imported from the plugin.
- Verification: acceptance `tests/tooling/install-build.test.ts::each icon shows LF in the text colour on the app colour`

### SPEC-04: start_url, scope and id point inside /limitflash/, and every install URL is same-origin
- Verifies: AC#3, DoD#4, DoD#9
- Behaviour: Given the same build. When the manifest is read:
  - `start_url === '/limitflash/'`, `scope === '/limitflash/'`, `id === '/limitflash/'`;
  - every URL in `[id, start_url, scope, ...icons[].src]` and both head-link hrefs match `/^\/limitflash\//` (so none
    starts with `//`, `http:` or `https:`);
  - `background_color` and `theme_color` equal the Q-1 manifest colour (`#0e0f12` with the recommended answer).
- Verification: acceptance `tests/tooling/install-build.test.ts::start_url, scope and id are /limitflash/ and every install URL is under it`

### SPEC-05: The plugin derives every URL from Vite's base and emits exactly the manifest and three icons
- Verifies: AC#1, AC#3
- Behaviour: Given `installPlugin()` with `configResolved({ base: '/other/' })` and a fake `emitFile` context. When
  `transformIndexHtml()` and `generateBundle()` are called:
  - the tags equal `installHeadTags('/other/')`, with hrefs `/other/manifest.webmanifest` and
    `/other/icons/apple-touch-icon-180.png`;
  - the emitted file names (sorted) are exactly `icons/apple-touch-icon-180.png`, `icons/icon-192.png`,
    `icons/icon-512.png`, `manifest.webmanifest`;
  - the emitted manifest parses to `appManifest('/other/')`, whose `start_url`, `scope` and `id` are `/other/` and
    whose icon `src` values start with `/other/icons/`;
  - each emitted icon equals `encodePng(renderPlaceholder(size, ICON_BACKGROUND, ICON_TEXT))`;
  - `plugin.apply === 'build'` and `plugin.name === 'limitflash-install'`.
- Verification: unit `tests/tooling/install-plugin.test.ts::installPlugin follows the configured base and emits the manifest and three icons`

### SPEC-06: Renderer and PNG encoder are exact and deterministic
- Verifies: AC#2
- Behaviour: Given the renderer and encoder called directly, When their output is inspected, Then:
  - Given `renderPlaceholder(20, '#2f6b4f', '#f2f3f5')`, the pixel map equals the §5 worked example (62 text
    pixels), and `renderPlaceholder(180, …)` has 5,022 text pixels.
  - `renderPlaceholder(0, …)` throws `size must be a positive integer, got 0`, and
    `renderPlaceholder(20, 'green', '#f2f3f5')` throws `colour must be #rrggbb, got green`.
  - Given `encodePng` of a 2 × 1 image (red, green), the output starts with the PNG signature, and its chunks are
    exactly `IHDR, IDAT, IEND`.
  - IHDR is width 2, height 1, bytes `8, 2, 0, 0, 0`. Every chunk's CRC equals `crc32(type + data)`, and the inflated
    IDAT is `[0, 255, 0, 0, 0, 255, 0]`.
  - Encoding the same image twice gives identical bytes.
- Verification: unit `tests/tooling/install-plugin.test.ts::renderPlaceholder draws LF on the grid and encodePng writes a valid deterministic PNG`

### SPEC-07: The deployed site serves the manifest under /limitflash/ (orchestrator-only, post-merge)
- Verifies: AC#3
- Behaviour: Given the merge to main and a green main CI run (`deploy` and `deployed-smoke` succeed). When the live
  manifest and an icon are fetched:
  - `curl -fsS https://gregswhiteaz.github.io/limitflash/manifest.webmanifest` returns JSON whose `start_url`,
    `scope` and `id` are `/limitflash/`;
  - `curl -fsS -o /dev/null -w '%{http_code} %{content_type}' https://gregswhiteaz.github.io/limitflash/icons/icon-512.png`
    prints `200 image/png`.

  Dry-run at HEAD 04937f3: the manifest URL returns 404, so this check fails before the change. The orchestrator
  records the run id and output in `doit/TASK-2.3/changes.md`.
- Verification: command (orchestrator-only, post-merge) `curl -fsS https://gregswhiteaz.github.io/limitflash/manifest.webmanifest | node -e "const m=JSON.parse(require('fs').readFileSync(0,'utf8'));process.exit(m.start_url==='/limitflash/'&&m.scope==='/limitflash/'&&m.id==='/limitflash/'?0:1)"` exits 0

### SPEC-08: Manual installs on Mac and iPhone (deferred to TASK-2.16; not proved in this task)
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the deployed site https://gregswhiteaz.github.io/limitflash/. The user does three installs:
  1. Current Chrome on macOS offers Install (address-bar install icon or ⋮ > Cast, save and share > Install page as
     app), and the installed app opens in its own window without browser controls.
  2. Safari 17+ on macOS: File > Add to Dock adds "LimitFlash", which opens from the Dock without browser controls.
  3. Safari on iOS: Share > Add to Home Screen adds "LimitFlash" with the LF icon, and it opens from the Home Screen
     without browser controls.

  **The builder and the Judge are not expected to prove this, and autopilot does not perform it.** DoD#1–3 stay
  unticked when TASK-2.3 is Done. Their proof moves to TASK-2.16, a verification-only tracker task (depends on
  TASK-2.3 and TASK-2.4) that autopilot skips and the user completes. A missing SPEC-08 proof is not a reason to
  fail this task. If Chrome does not offer Install, see A-8.
- Verification: manual — deferred to TASK-2.16 (user-only, post-deploy). The user records the results there with the
  date and the browser or iOS version.

### SPEC-09: Lint, typecheck, Prettier, coverage and the existing suites stay green
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8, DoD#9, DoD#11
- Behaviour: Given the change. When the full checks run:
  - `npm run lint` (ESLint `--max-warnings 0` and `prettier --check .`, now including `tools/`) and
    `npm run typecheck` (now including `tools/`) exit 0;
  - `npm test` reports 29 files and 126 tests passed (unchanged) and meets the coverage thresholds of ≥ 90% lines in
    `src/core/` and ≥ 70% overall;
  - `npm run e2e` passes with the same counts as at HEAD. This includes the locked `e2e/pages-base-path.spec.ts`,
    which fails on any request outside `/limitflash/`, with status ≥ 400, or failed, so it also covers any
    manifest or icon fetch the browsers make (DoD#9);
  - `npm run test:tooling` reports 8 files and 26 tests passed (20 → 26; the sandbox runs still pass with the
    plugin in `vite.config.ts`).

  No screen or control is added or changed, so DoD#7, #8 and #11 are met by the unchanged axe scan and layout sweep.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling`

### SPEC-10: README says how the app installs
- Verifies: DoD#10
- Behaviour: Given `README.md`. When `## Deployment` is read, it ends with a paragraph that:
  - says the build emits `manifest.webmanifest` and placeholder "LF" icons from `tools/pwa/install-plugin.ts`;
  - says the app installs with Chrome's Install on macOS, with Safari's File > Add to Dock on macOS, and with Share >
    Add to Home Screen on iOS.

  The strings pinned by `tests/readme.test.ts` are unchanged.
- Verification: command `grep -c "manifest.webmanifest" README.md` ≥ 1 and `grep -c "Add to Home Screen" README.md` ≥ 1 and `npx vitest run tests/readme.test.ts` passes (both greps print 0 at HEAD 04937f3)

## 7. Edge cases
- Base path: `config.base` from Vite always ends with `/`, so `base + file` is well formed. A different base is
  covered by SPEC-05.
- Icon sizes: the three sizes are fixed. The rounding at 192 and 512 px (non-integer px per unit) is covered by the
  sample points in SPEC-03, all checked against the prototype.
- Invalid renderer input: SPEC-06.
- Concurrency: the build test writes to its own `mkdtemp` dir and tooling files run one at a time
  (`vite.config.ts:12`). It never touches `dist/`, so it cannot race the e2e web server's build.
- Interrupted build: `beforeAll` asserts exit 0 and prints stdout and stderr on failure. `afterAll` removes the temp
  dir.
- Dependency failure, permissions, duplicates: N/A. There is no I/O or network at build time beyond Vite's own
  output.
- Stale icon on iOS after TASK-2.11: N/A here. iOS caches by URL, and TASK-2.11 keeps the file names (A-2).

## 8. Security considerations
- Trust boundaries: none new. The plugin takes no input apart from Vite's resolved `base` and reads no file.
- New dependencies: none. It uses `node:zlib` and `node:buffer` only (D-1).
- Same-origin only: every install URL is root-relative under `/limitflash/` (SPEC-04). REQ-049.1 is upheld.
- CSP (TASK-2.8, later): it will need `manifest-src 'self'` and `img-src 'self'` (or a `default-src 'self'` that
  covers them) for these files. Noted for that story; nothing to do here.
- Secrets, injection, logging, randomness: N/A.

## 9. Non-functional
- Size: each icon ≤ 10 KB. The prototype gave 501 B, 555 B and 2,582 B. Not asserted; informational.
- Build time: the plugin adds < 100 ms. The prototype's whole build took 60 ms. Not asserted (no timing tests).
- CI time: `npm test` and the `unit`/`e2e` jobs are unchanged. The Tooling job gains one production build
  (< 2 s) and two test files.

## 10. Test plan
- Test command: `npm test && npm run e2e && npm run test:tooling`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173`, then open `http://localhost:4173/limitflash/` in
  Chrome. DevTools > Application > Manifest shows "LimitFlash", standalone, and the 192 and 512 px LF icons, and the
  address bar offers Install. Live (after merge): https://gregswhiteaz.github.io/limitflash/
- New tests (path → SPEC ids):
  - `tests/tooling/install-build.test.ts` (acceptance, 4 `it`s, one shared `beforeAll` build) → SPEC-01, SPEC-02,
    SPEC-03, SPEC-04
  - `tests/tooling/install-plugin.test.ts` (unit, 2 `it`s) → SPEC-05, SPEC-06
- Expected counts (from the runner summary):
  - `npm test`: 29 files, 126 tests (unchanged)
  - `npm run test:tooling`: 6 → 8 files, 20 → 26 tests (4 + 2 new)
  - e2e: unchanged
- Locked files touched: none. `tests/tooling/support/sandbox.ts` is not locked.
- Predicted mutants. Each should make at least one listed test fail; the geometry was checked against the prototype:
  - drop the F middle-bar rect → SPEC-03 (15, 10) and SPEC-06 fail
  - swap background and text colours → SPEC-03 fails
  - emit `icon-192.png` at 180 px → SPEC-01 and SPEC-02 fail
  - `start_url: '/'` → SPEC-04 fails
  - hard-code `/limitflash/` instead of `config.base` → SPEC-05 fails
  - drop the apple-touch-icon tag → SPEC-01 fails
  - remove `tools/pwa` from `SANDBOX_DIRS` → the existing sandbox tooling tests fail to load `vite.config.ts`
- Judge end-to-end scenario on the branch:
  1. `npm run test:tooling` and `npm test`, and confirm the counts.
  2. `npm run build && npm run preview -- --port 4173`, then:
     - `curl -s http://localhost:4173/limitflash/manifest.webmanifest`;
     - open `http://localhost:4173/limitflash/icons/icon-512.png` and see white "LF" on the app colour;
     - in Chromium DevTools > Application > Manifest, confirm there are no errors.
  3. Confirm the branch's Tooling workflow run is green (`gh run list --workflow tooling.yml --branch doit/TASK-2.3 -L 1`).
- Orchestrator-only steps:
  - SPEC-07 after the merge.
  - None for SPEC-08: its proof is deferred to TASK-2.16 (user-completed). Leave DoD#1–3 unticked at Done.

## 11. Open questions
None. Q-1 (app colour) was auto-accepted with the recommended option in autopilot, not decided by the user: icon
background `#2f6b4f`, "LF" lettering `#f2f3f5`, manifest `background_color` and `theme_color` `#0e0f12` (D-5).

## 12. Clarifications log
See `doit/TASK-2.3/qa.md`.
