# Changes — TASK-2.11

- `src/assets/limitflash-logo.jpg` — new. The LimitFlash logo (512 × 512 baseline JPEG, 3 components), made once by `make-logo.ts`.
- `tools/pwa/make-logo.ts` — new. One-off script: draws the logo from TLH's logo in Chromium (all requests aborted, TLH logo inlined as a data URL) and writes `doit/TASK-2.11/preview/compare.png`. Not part of the build.
- `tools/pwa/app-icons.ts` — dropped the "LF" renderer (`GLYPH_GRID`, `GLYPH_RECTS`, `parseColour`, `renderPlaceholder`); ported TLH's `decodeLogo`, `resizeArea`, `padSquare`, `generateIcons`; `ICONS` gains `content` and the maskable 512 entry.
- `tools/pwa/install-plugin.ts` — `LOGO_PATH`; reads the logo from `config.root`, emits the generated icons; manifest lists every non-apple icon with its own purpose (adds maskable). Dropped `ICON_BACKGROUND` / `ICON_TEXT`.
- `package.json` / `package-lock.json` — devDependency `jpeg-js` 0.4.4 pinned exactly (Q-2: decode the logo at build time; BSD-3-Clause, no dependencies, same pin as TLH).
- `tests/tooling/support/sandbox.ts` — `CONFIG_DIRS` gains `src/assets` so sandbox builds can read the logo.
- `tests/tooling/install-build.test.ts` — LOCKED (TASK-2.3), re-pinned per Q-3 / spec §5: maskable manifest entry and file, 5 URLs, logo-match + safe-zone test (SPEC-03), inverted "no icon is the LF placeholder" test (SPEC-05). No assertion dropped.
- `tests/tooling/install-plugin.test.ts` — unit tests rewritten for the logo pipeline (SPEC-06..09) and keeps the `encodePng` check.
- `README.md` — "Install as an app" paragraph names the logo, the maskable icon and `make-logo.ts`.
- `doit/TASK-2.11/preview/` — work folder: `compare.png` and the four built icons for the user's AC#1 sign-off.
