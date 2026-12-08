# Spec: TASK-2.11 — Recognise LimitFlash by its own logo icon

Status: READY (approved 2026-12-07)
Task: TASK-2.11 · Parent/epic: TASK-2 · Requirements: REQ-050.3, REQ-055.1 (replaces REQ-011.4) · Dream: limit-flash

## 1. Summary
LimitFlash gets its own logo, `src/assets/limitflash-logo.jpg`: a 512 × 512 variant of TLH Trainer's logo
(`limitholdem/src/assets/tlh-logo.jpg`). At build time the install plugin makes the four app icons from it (180, 192,
512 and a maskable 512 px), as TLH Trainer does. These replace the "LF" placeholders from TASK-2.3, keep the same
URLs, and add the maskable icon to the manifest. The logo is made once, with no paid tool or service. A committed
script draws a new wordmark over the TLH emblem in an SVG page and has Playwright's Chromium (already a dev
dependency) save it as a JPEG. AC#1 needs the user's own sign-off, so it stays unticked at Done (SPEC-01).

## 2. Scope
- In scope:
  - `src/assets/limitflash-logo.jpg` (new): the logo, 512 × 512, baseline JPEG.
  - `tools/pwa/make-logo.ts` (new): a one-off script that draws the logo from the TLH logo and writes the preview
    sheet. It is not part of the build.
  - `tools/pwa/app-icons.ts`: drop the "LF" renderer. Port TLH's `decodeLogo`, `resizeArea`, `padSquare` and
    `generateIcons`. `ICONS` gains `content` and the maskable entry.
  - `tools/pwa/install-plugin.ts`: read the logo, emit the generated icons, and list the maskable icon in the manifest.
    Drop `ICON_BACKGROUND` and `ICON_TEXT`.
  - `package.json` / `package-lock.json`: devDependency `jpeg-js` 0.4.4 (Q-2).
  - `tests/tooling/support/sandbox.ts`: `CONFIG_DIRS` gains `'src/assets'`, so sandbox builds can read the logo.
  - `tests/tooling/install-build.test.ts` (LOCKED, owner TASK-2.3): re-pinned to the logo icons (Q-3, §5).
  - `tests/tooling/install-plugin.test.ts` (unit, not locked): rewritten for the new functions.
  - `README.md`: the "Install as an app" paragraph names the logo and the maskable icon, and says how to remake
    the logo.
  - `doit/TASK-2.11/preview/` (work folder, not counted in the budget): `compare.png` and the four built icons, for
    the user's sign-off.
- Not doing:
  - No change to the manifest's name, colours, `id`, `start_url` or `scope`. No new head tag (no `theme-color`), and
    no favicon.
  - No app screen or UI change. The logo is not shown inside the app (no splash or Home logo).
  - No workflow change. `src/assets/**` is not added to the Tooling path list: the `e2e` job builds the app on every
    push (`playwright.config.ts:50-56`), so a broken logo already fails CI.
  - No automated test of `make-logo.ts`. It runs by hand, once, and its output depends on the fonts installed on the
    machine. Its result, the committed JPEG, is what the tests check.
  - No `npm` script for `make-logo.ts`. Run it with `node tools/pwa/make-logo.ts`.
  - No change to any other locked test. `e2e/offline.spec.ts` (TASK-2.4) uses `arrayContaining` for icon URLs
    (`e2e/offline.spec.ts:40-48`), so it passes unchanged and the precache picks up the new maskable file by itself.
  - The builder, Judge and autopilot do not tick AC#1 (SPEC-01).
- Scope budget: files=10, lines=520   (app-icons.ts ~110, install-plugin.ts ~25, make-logo.ts ~110,
  install-build.test.ts ~90, install-plugin.test.ts ~140, sandbox.ts 2, package.json 1, package-lock.json ~12,
  README.md ~10, limitflash-logo.jpg binary)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Icon file names and URLs stay as they are. The new file is `icons/icon-maskable-512.png` | yes | TASK-2.3 A-2 chose fixed names so this story could swap the art without changing a URL (`doit/TASK-2.3/spec.md` A-2). The maskable name is TLH's (`limitholdem/tools/pwa/app-icons.ts:25`). AC#4's "none of the LF placeholder icons remains" means no icon still shows the LF art (SPEC-05) | Rename to `logo-*.png` |
| A-2 | The maskable icon is the logo resized to 410 × 410 and centred on a `#000000` 512 × 512 square (offset 51). The other three are full-bleed resizes | yes | TLH's choice (`limitholdem/doit/TASK-13.12/spec.md` A-3). The logo's own field is black, so the padding cannot be seen. SPEC-03 checks the safe zone directly; if the new wordmark breaks it, the builder lowers 410 until it passes and records the value | 72 % content |
| A-3 | "Artwork inside the safe zone" is tested as: every maskable pixel whose centre is more than 204.8 px (40 % of 512) from the icon centre has each channel ≤ 48 | yes | The maskable safe zone is a centred circle with a radius of 40 % of the icon. The logo's field is black JPEG with small noise, so ≤ 48 tolerates the noise but catches any wordmark, chip or card | Exact `#000000` (fails on JPEG noise) |
| A-4 | Resizing uses TLH's area-average (box) filter, rounding half up | yes | Deterministic, no dependency, and proven in TLH (`limitholdem/tools/pwa/app-icons.ts:44-80`) | Nearest neighbour (jagged); bilinear |
| A-5 | `make-logo.ts` reads the TLH logo from `../limitholdem/src/assets/tlh-logo.jpg` by default, or from a path given as its first argument. The TLH file is not copied into this repo | yes | The build needs only the result. Keeping one copy of the TLH art avoids two logos drifting apart | Commit `tlh-logo.jpg` under `tools/pwa/` |
| A-6 | The preview sheet `compare.png` is 1024 × 512: the TLH logo on the left and the LimitFlash logo on the right, each at 512 px | yes | It is enough to judge "a variant of" side by side. The four built icons are copied next to it to judge Dock and Home Screen sizes | Add a masked-circle view of the maskable icon |

## 3. Current system
- `tools/pwa/app-icons.ts:19-23` lists three icons (192 any, 512 any, 180 apple) with no maskable entry.
  `renderPlaceholder` (`:44-59`) draws "LF" from `GLYPH_RECTS` (`:28-34`). `encodePng` (`:72-91`) is the same
  deterministic encoder as TLH's (`limitholdem/tools/pwa/app-icons.ts:105-124`), so it stays.
- `tools/pwa/install-plugin.ts:6-8` holds the placeholder colours `ICON_BACKGROUND` / `ICON_TEXT`.
  `appManifest` (`:12-29`) lists only `purpose === 'any'` icons, all with `purpose: 'any'`. `installHeadTags`
  (`:31-40`) links the 180 px apple-touch icon. `generateBundle` (`:52-65`) emits the placeholders and the manifest.
  `configResolved` reads only `config.base`.
- `vite.config.ts:31` registers `installPlugin()` before `cspPlugin()` and `precachePlugin()`, so the precache sees
  every emitted icon (README "Offline": "it caches every built file").
- `src/assets/` does not exist. No JPEG or image library is installed (`package.json:21-45`).
- The tests:
  - `tests/tooling/install-build.test.ts` (LOCKED by TASK-2.3, `doit/TASK-2.3/state.json`) builds into a temp dir.
    It asserts the manifest icon list (`:115-128`), exactly four install URLs and three PNGs (`:142-160`), and the
    two-colour LF art (`:162-175`).
  - `tests/tooling/install-plugin.test.ts` is a unit test, not locked.
  - Both run only in `npm run test:tooling`. That runs on the Tooling workflow when `tools/**` or `tests/tooling/**`
    change, and daily (`.github/workflows/tooling.yml:4-18`).
- `tests/tooling/support/sandbox.ts:51`: `CONFIG_DIRS = ['tools/pwa', 'tools/privacy']` is copied into every
  sandbox. A sandbox build would fail without `src/assets`, because the plugin reads the logo from `config.root`.
- `tests/privacy/privacy-build.acceptance.test.ts` (LOCKED, TASK-2.8/2.15) runs a real build in `npm test`. It
  scans `package.json` for tracking packages and the built text files for third-party URLs. `jpeg-js` is neither,
  and PNGs are not scanned.
- The CSP (`tools/privacy/csp-plugin.ts:5`) has `img-src 'self'` and `manifest-src 'self'`. The icons are
  same-origin, so the CSP does not change.
- TLH's logo is a 512 × 512 baseline JPEG (`file` output). Its parts: A♠ K♥ cards, a Texas flag map, red and blue
  chips, a dark ring and a wordmark banner ("TLH" in chrome silver italic, "TRAINER" in red,
  "TEXAS LIMIT HOLD 'EM", a star), all on black.
- Existing code to reuse:
  - `limitholdem/tools/pwa/app-icons.ts:30-41` → `decodeLogo` (`jpeg-js` `decode` with `useTArray`,
    `formatAsRGBA: false`, and errors that name the path).
  - `limitholdem/tools/pwa/app-icons.ts:44-80` → `axisWeights` and `resizeArea`.
  - `limitholdem/tools/pwa/app-icons.ts:82-97` → `padSquare`.
  - `limitholdem/tools/pwa/app-icons.ts:127-132` → `generateIcons`.
  - `limitholdem/tools/pwa/install-plugin.ts:43-60` → `generateBundle` reads `resolve(config.root, LOGO_PATH)`.
  - `tools/pwa/app-icons.ts:61-91` (this repo) → keep `pngChunk` and `encodePng` as they are.
  - `tests/tooling/install-build.test.ts:44-77` → keep the `chunks`, `ihdrSize` and `decode` helpers for pixel
    checks.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Logo design: Approved by Q-1 (auto-accepted, recommended) | §11 Q-1 | User-visible brand | yes | Q-1 auto-accepted (recommended) |
| D-2 | Logo production: `make-logo.ts` builds an SVG page. The page has the TLH JPEG as `<image>`, a redrawn banner over the TLH wordmark (same shape and dark fill), and the new wordmark as SVG `<text>` with a chrome `linearGradient` fill and a dark stroke, in TLH's red `#c8102e`-like accent. Chromium renders the page at 512 × 512 and saves a JPEG (quality 92). The output is committed | Hand-draw a whole new SVG emblem (weaker likeness to TLH, much more work); an online or AI image tool (paid, or needs a service and network); an image library such as `sharp` (new native dependency) | Free and local. It reuses TLH's pixels for the shared emblem, so the family likeness is exact, and it uses only tools already installed (`@playwright/test` 1.65.1). Re-running it with a tweak answers user feedback on AC#1 | yes | Q-1 auto-accepted (recommended) |
| D-3 | Decode the logo with `jpeg-js` 0.4.4 as a devDependency (licence BSD-3-Clause, no dependencies of its own), the same pinned version as TLH | §11 Q-2 | New dependency | yes | Q-2 auto-accepted (recommended) |
| D-4 | The re-pinned build test stays in `tests/tooling/install-build.test.ts`, so one build covers TASK-2.3's and TASK-2.11's checks. No second build file is added | A new `tests/tooling/logo-icons.test.ts` with its own build (about 20-40 s more on each Tooling run) | Lean CI. The checks are about the same build output | no | n/a |
| D-5 | Re-pin TASK-2.3's locked build test as listed in §5 | §11 Q-3 | Changes another story's locked test | yes | Q-3 auto-accepted (recommended) |

## 5. Design

### Files to create / modify
- `src/assets/limitflash-logo.jpg` — new. The logo (512 × 512, baseline, 3 components).
- `tools/pwa/make-logo.ts` — new. Draws the logo and the preview sheet.
- `tools/pwa/app-icons.ts` — swap the placeholder renderer for the logo pipeline.
- `tools/pwa/install-plugin.ts` — logo-based icons and the maskable manifest entry.
- `package.json` — devDependency `"jpeg-js": "0.4.4"`.
- `package-lock.json` — the matching lock entry (`npm install -D -E jpeg-js@0.4.4`).
- `tests/tooling/support/sandbox.ts` — `CONFIG_DIRS` gains `'src/assets'`, and the comment above it says why.
- `tests/tooling/install-build.test.ts` — re-pinned (acceptance, SPEC-02..05).
- `tests/tooling/install-plugin.test.ts` — rewritten (unit, SPEC-06..09).
- `README.md` — the "Install as an app" paragraph (SPEC-13).

### Components, interfaces and data
`tools/pwa/app-icons.ts`. It imports `decode` from `jpeg-js`, `crc32` / `deflateSync` from `node:zlib` and `Buffer`
from `node:buffer`.
```ts
export interface Rgb { width: number; height: number; data: Uint8Array } // unchanged
export interface AppIcon { file: string; size: number; content: number; purpose: 'any' | 'maskable' | 'apple' }
export const ICONS: readonly AppIcon[] = [
  { file: 'icons/icon-192.png', size: 192, content: 192, purpose: 'any' },
  { file: 'icons/icon-512.png', size: 512, content: 512, purpose: 'any' },
  { file: 'icons/icon-maskable-512.png', size: 512, content: 410, purpose: 'maskable' },
  { file: 'icons/apple-touch-icon-180.png', size: 180, content: 180, purpose: 'apple' },
];
export function decodeLogo(bytes: Uint8Array, path: string): Rgb;      // TLH port
export function resizeArea(src: Rgb, size: number): Rgb;                // TLH port
export function padSquare(content: Rgb, size: number): Rgb;             // TLH port, pads with #000000
export function encodePng(img: Rgb): Uint8Array;                        // unchanged
export function generateIcons(logo: Rgb): { file: string; bytes: Uint8Array }[]; // ICONS order
```
`GLYPH_GRID`, `GLYPH_RECTS`, `parseColour` and `renderPlaceholder` are deleted.

`tools/pwa/install-plugin.ts`:
- `export const LOGO_PATH = 'src/assets/limitflash-logo.jpg'`.
- `appManifest(base).icons` = `ICONS.filter(i => i.purpose !== 'apple')` mapped to
  `{ src: base + file, sizes: 'NxN', type: 'image/png', purpose: i.purpose }`, in order: 192 any, 512 any, maskable
  512.
- `configResolved` stores `config.base` and `config.root`.
- `generateBundle` emits every `generateIcons(decodeLogo(readFileSync(resolve(root, LOGO_PATH)), LOGO_PATH))` file,
  then the manifest.
- `installHeadTags`, `MANIFEST_FILE`, `APPLE_TOUCH_ICON` and `MANIFEST_COLOR` are unchanged.

`tools/pwa/make-logo.ts`, run with `node tools/pwa/make-logo.ts [tlhLogoPath] [previewDir]`:
- Default paths: `../limitholdem/src/assets/tlh-logo.jpg` and `doit/TASK-2.11/preview`.
- It reads the TLH JPEG and embeds it as a `data:image/jpeg;base64,` URL, so the page loads nothing over the network.
- It launches `chromium` from `@playwright/test` and aborts every request with `page.route('**/*', r => r.abort())`,
  so a request to another origin is impossible.
- It renders the SVG described in D-2 at a 512 × 512 viewport and writes `src/assets/limitflash-logo.jpg` with
  `page.screenshot({ type: 'jpeg', quality: 92 })`.
- It then renders the 1024 × 512 sheet (TLH | LimitFlash) to `<previewDir>/compare.png`.
- It imports only `node:` modules and `@playwright/test`.
- Exit code 1 with `cannot read <path>` if the TLH logo is missing.
- The builder also copies the built `dist/icons/*.png` into `doit/TASK-2.11/preview/` after `npm run build`.

### Rules and algorithms
- `resizeArea` worked example: the 2 × 2 image [`#000000`, `#ffffff` / `#ff0000`, `#0000ff`] resized to 1 px is
  `#804080`. R = 510/4 = 127.5 → 128, G = 255/4 = 63.75 → 64, B = 127.5 → 128. A same-size resize returns the input
  unchanged.
- `padSquare`: a 1 × 1 `#ff0000` padded to 3 has red at (1, 1) and `#000000` at the other 8 pixels.
  `offset = floor((size − w) / 2)`. Padding 4 px into 3 throws `cannot pad a 4 px image into 3 px`.
- `decodeLogo` errors: bytes that are not a JPEG throw `<path> is not a readable JPEG`. A non-square JPEG throws
  `<path> must be square, got <w>x<h>`.
- A 512 px logo makes `icons/icon-512.png` hold exactly the logo's decoded pixels. The other icons are its
  box-filtered resizes.

### Re-pin of `tests/tooling/install-build.test.ts` (Q-3; owner TASK-2.3)
No assertion is dropped. Each one is changed to the new expected value or swapped for its logo counterpart:
1. `:111` test title → "…lists the 192, 512 and maskable 512 px logo icons…". The `manifest.icons` `toEqual`
   (`:115-128`) gains a third entry: `{ src: '/limitflash/icons/icon-maskable-512.png', sizes: '512x512', type:
   'image/png', purpose: 'maskable' }`. The PNG signature and IHDR-size loop over `manifest.icons` is kept.
2. `:147` `urls.length` 4 → 5. `:155` the PNG list gains `'icon-maskable-512.png'`, and `ICON_SIZES` gains
   `'icon-maskable-512.png': 512`. The exact-size loop is kept, and the title names the maskable icon.
3. `:162-175` "each icon shows LF…" becomes two tests. One is SPEC-03: each icon matches the logo, and the maskable
   icon keeps its art inside the safe zone. The other is SPEC-05: no icon is the LF placeholder. It keeps the colour
   set check and inverts it: the colour set is not `{#2f6b4f, #f2f3f5}`, and there are more than 16 distinct colours.
   It also keeps the 11 LF sample-point checks as a "not all LF points match" assertion.
   `ICON_BACKGROUND`, `ICON_TEXT`, `TEXT_POINTS` and `BACKGROUND_POINTS` stay as the placeholder's known values.
4. The `:79` comment → "TASK-2.3 / TASK-2.11: the production build is installable under /limitflash/ with the
   LimitFlash logo icons."
5. The `start_url` / `scope` / `id` test (`:177`) is unchanged.

The re-pinned file imports nothing from `tools/` for its pixel checks. It decodes the committed logo itself with
`jpeg-js`, so it states the behaviour and does not call `generateIcons`.

### Error handling and configuration
- A missing logo makes the build fail. The `ENOENT` error names `…/src/assets/limitflash-logo.jpg`, and Vite exits
  non-zero. A logo that is unreadable or not square fails with the `decodeLogo` messages above.
- There are no new settings.

## 6. Behaviour specification

### SPEC-01: Logo previews are saved and AC#1 waits for the user's sign-off
- Verifies: AC#1, DoD#1
- Behaviour: Given the committed `src/assets/limitflash-logo.jpg`, When the build finishes, Then
  `doit/TASK-2.11/preview/` holds `compare.png` (1024 × 512, TLH left, LimitFlash right) and the four built icons.
  AC#1 stays unticked at Done, and the task's final summary says "AC#1 pending user sign-off on the logo; previews
  in doit/TASK-2.11/preview/". Neither the builder, the Judge nor autopilot signs off. The user records the sign-off
  in this story later.
- Verification: manual `ls doit/TASK-2.11/preview` lists `compare.png`, `apple-touch-icon-180.png`, `icon-192.png`,
  `icon-512.png` and `icon-maskable-512.png`. `file src/assets/limitflash-logo.jpg` reports `JPEG image data`, `baseline`,
  `512x512`, `components 3`. The user views `compare.png`.

### SPEC-02: The build has the four icons at their exact sizes
- Verifies: AC#2, DoD#2
- Behaviour: Given `npm run build`, When `dist/icons/` is listed, Then it holds exactly `apple-touch-icon-180.png`,
  `icon-192.png`, `icon-512.png` and `icon-maskable-512.png`. Each one is a PNG with IHDR 180×180, 192×192, 512×512
  and 512×512 respectively. Every icon URL in the manifest and `index.html` (5 URLs in all) exists under
  `/limitflash/`.
- Verification: acceptance `tests/tooling/install-build.test.ts::every icon the manifest or index.html names exists and the icons are exactly 180, 192, 512 and maskable 512 px`

### SPEC-03: Every icon is generated from the LimitFlash logo, and the maskable art is inside the safe zone
- Verifies: AC#2, DoD#1, DoD#2
- Behaviour: Given the production build and the committed logo, decoded with `jpeg-js`:
  - When each any/apple icon is compared with the logo sampled at the matching point (nearest neighbour), Then the
    mean absolute difference per channel is ≤ 12. `icon-512.png` equals the decoded logo exactly.
  - When the maskable icon is checked, Then its centred 410 × 410 region (offset 51) matches the logo the same way
    (≤ 12), every pixel outside that region is `#000000`, and every pixel whose centre is more than 204.8 px from
    (256, 256) has each channel ≤ 48 (A-3).
- Verification: acceptance `tests/tooling/install-build.test.ts::each icon is the LimitFlash logo at its size and the maskable icon keeps the art inside the safe zone`

### SPEC-04: The manifest lists the logo icons with a maskable one, and index.html links the 180 px icon
- Verifies: AC#3, DoD#2
- Behaviour: Given the production build, When `manifest.webmanifest` is read, Then `icons` equals, in order:
  - `{src:'/limitflash/icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'}`
  - the same for 512
  - `{src:'/limitflash/icons/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}`

  And `index.html` has exactly one
  `<link rel="apple-touch-icon" href="/limitflash/icons/apple-touch-icon-180.png">` before `</head>`, and that file
  is 180 × 180.
- Verification: acceptance `tests/tooling/install-build.test.ts::the built manifest names LimitFlash, is standalone and lists the 192, 512 and maskable 512 px logo icons, and index.html links the 180 px apple-touch-icon`

### SPEC-05: No LF placeholder icon remains
- Verifies: AC#4, DoD#2
- Behaviour: Given the production build, When each PNG in `dist/icons/` is decoded, Then none has the colour set
  `{#2f6b4f, #f2f3f5}`, each has more than 16 distinct colours, and none matches all 11 of the LF sample points
  (5 text points `#f2f3f5`, 6 background points `#2f6b4f`). `tools/pwa/app-icons.ts` no longer exports
  `renderPlaceholder`.
- Verification: acceptance `tests/tooling/install-build.test.ts::no icon is the LF placeholder`

### SPEC-06: decodeLogo reads a square JPEG and names the file when it cannot
- Verifies: DoD#1, DoD#2
- Behaviour: Given a 4 × 4 JPEG made in the test with `jpeg-js` `encode`, When decoded, Then the result is 4 × 4 with
  48 RGB bytes. Given the bytes `[1,2,3]`, Then it throws `x.jpg is not a readable JPEG`. Given a 4 × 2 JPEG, Then it
  throws `x.jpg must be square, got 4x2`.
- Verification: unit `tests/tooling/install-plugin.test.ts::decodeLogo reads a square JPEG and names the file when it cannot`

### SPEC-07: resizeArea and padSquare follow the worked examples
- Verifies: AC#2, DoD#2
- Behaviour: As in §5 Rules: a 2 × 2 image resized to 1 px is `#804080`, and a same-size resize is the identity.
  Padding 1 × 1 red to 3 puts red at the centre and black elsewhere. Padding 4 into 3 throws
  `cannot pad a 4 px image into 3 px`. `generateIcons` of a 512 px image returns the four `ICONS` files in order,
  each a PNG of its `size`.
- Verification: unit `tests/tooling/install-plugin.test.ts::resizeArea, padSquare and generateIcons make each icon size from one image`

### SPEC-08: The plugin emits the manifest and the four logo icons and follows base
- Verifies: AC#2, AC#3, DoD#2
- Behaviour: Given `installPlugin()` with `configResolved({ base: '/other/', root: REPO_ROOT })`, When
  `generateBundle` runs with a fake `emitFile`, Then the emitted names are the four icon files plus
  `manifest.webmanifest`. Each icon equals `generateIcons(decodeLogo(<committed logo>))`. The manifest equals
  `appManifest('/other/')`, with three icons under `/other/icons/` and the last one `purpose: 'maskable'`.
- Verification: unit `tests/tooling/install-plugin.test.ts::installPlugin follows the configured base and emits the manifest and four logo icons`

### SPEC-09: A missing logo fails the build with the logo's path
- Verifies: DoD#2
- Behaviour: Given `configResolved({ base: '/', root: <empty temp dir> })`, When `generateBundle` runs, Then it throws
  an error whose message contains `src/assets/limitflash-logo.jpg`.
- Verification: unit `tests/tooling/install-plugin.test.ts::generateBundle fails naming the logo path when the logo is missing`

### SPEC-10: Lint, typecheck, format and tests pass, and coverage holds
- Verifies: DoD#2, DoD#3, DoD#4
- Behaviour: Given the change, When the five commands in §10 run, Then each exits 0 with zero warnings. Coverage
  stays ≥ 90 % for `src/core/**` and ≥ 70 % overall, because no `src/**/*.ts(x)` changes.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-11: No screen changes; the shared sweep, axe and 44 px checks still pass
- Verifies: DoD#5, DoD#6, DoD#9
- Behaviour: Given no screen, screen state or control is added or changed, When the e2e suite runs, Then
  `e2e/layout-sweep.spec.ts` (axe, widths 320-1440, 375 × 667 fit, 44 × 44 px) passes unchanged. No new e2e spec is
  added.
- Verification: command `npm run e2e`

### SPEC-12: No request to another origin is added
- Verifies: DoD#7
- Behaviour: Given the build, When the privacy acceptance test scans `package.json` and the built files, Then it
  finds no tracking package and no third-party URL. The icons are same-origin under `/limitflash/icons/`.
  `make-logo.ts` aborts every page request and embeds the TLH logo as a data URL.
- Verification: command `npx vitest run tests/privacy/privacy-build.acceptance.test.ts && grep -n "route('\*\*/\*'" tools/pwa/make-logo.ts`

### SPEC-13: README describes the logo icons and how to remake the logo
- Verifies: DoD#8
- Behaviour: Given `README.md`, When the "Install as an app" paragraph is read, Then it no longer says placeholder
  "LF" icons. It says `npm run build` makes the 180, 192, 512 and maskable 512 px icons from
  `src/assets/limitflash-logo.jpg`, and that `node tools/pwa/make-logo.ts` remakes the logo from TLH Trainer's.
- Verification: command `! grep -n 'placeholder "LF"' README.md && grep -n "limitflash-logo.jpg" README.md && grep -n "make-logo.ts" README.md`

## 7. Edge cases
- Missing logo: SPEC-09. Unreadable or non-square logo: SPEC-06.
- Maskable art outside the safe zone: SPEC-03.
- Logo larger or smaller than 512 px: `resizeArea` handles any square size. The committed logo is fixed at 512
  (SPEC-01), so `icon-512` is exact.
- Sandbox builds without `src/assets`: handled by the `sandbox.ts` change. Any tooling test that builds in a sandbox
  shows it.
- Stale cache of old placeholder icons on installed devices: the precache version changes with the content
  (TASK-2.4/2.10), so the new icons are fetched on update. The OS icon refresh is up to the platform, so N/A.
- Concurrency, permissions, randomness: N/A. This is a build-time, single-process step.

## 8. Security considerations
- New dependency: `jpeg-js` 0.4.4, a dev and build-time dependency only. It is not bundled into the app (it is
  imported only from `tools/`). Licence BSD-3-Clause, no transitive dependencies. 0.4.4 includes the fix for
  CVE-2020-8175 (unbounded memory on crafted JPEGs, fixed in 0.4.0) and keeps the default `maxResolutionInMP` and
  `maxMemoryUsageInMB` limits. It is pinned exactly in `package-lock.json`.
- Trust boundary: the only input is the committed `src/assets/limitflash-logo.jpg`, which is reviewed in the PR.
  `decodeLogo` rejects non-JPEG and non-square input.
- `make-logo.ts` runs by hand on a developer machine. It reads a local file, loads no remote content (it aborts every
  request and embeds a data URL), and writes only `src/assets/limitflash-logo.jpg` and the preview folder.
- CSP, authn/authz, secrets, logging, randomness: unchanged or N/A. The icons are same-origin static files.

## 9. Non-functional
- Build time: decoding and resizing one 512 px logo takes well under 1 s (TLH ships the same pipeline). Not measured
  separately.
- Icon size: no limit is set. The four PNGs are expected to total under 600 KB, as they are precached on first
  visit. The builder records the sizes in `build-log.md`.

## 10. Test plan
- Test command: `npm test && npm run test:tooling`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview` then open `http://localhost:4173/limitflash/manifest.webmanifest` and `/limitflash/icons/icon-maskable-512.png`
- New tests:
  - `tests/tooling/install-build.test.ts` (re-pinned) → SPEC-02, 03, 04, 05.
  - `tests/tooling/install-plugin.test.ts` → SPEC-06, 07, 08, 09.
- End-to-end for the Judge:
  1. `npm run build`.
  2. Open `dist/icons/*.png` and check they show the LimitFlash logo, not "LF".
  3. Read `dist/manifest.webmanifest` and confirm three icons, the last one maskable.
  4. `grep apple-touch-icon dist/index.html`.
  5. View `doit/TASK-2.11/preview/compare.png`. Do not tick AC#1.

## 11. Open questions
None — Q-1 to Q-3 auto-accepted (recommended), see qa.md. AC#1 (user logo sign-off) stays pending.

## 12. Clarifications log
See `doit/TASK-2.11/qa.md`.
