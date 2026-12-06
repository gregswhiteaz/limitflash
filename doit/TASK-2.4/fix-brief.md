# Fix brief — TASK-2.4 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] e2e/offline.spec.ts:spec01-missing-js-css-icon-presence-assertions (code review)
- Where: e2e/offline.spec.ts:96
- Problem: SPEC-01's Then says the built list contains index.html, manifest.webmanifest, at least one assets/*.js, at least one assets/*.css and the three icons/*.png. The test only checks index.html and manifest.webmanifest. If the build stopped emitting the CSS file or an icon (for example an installPlugin regression), the cache would still equal dist/ and the journey would pass, even though AC#1 says the cache holds the styles and icons.
- Evidence: expect(built).toEqual(expect.arrayContaining([`${APP_URL}index.html`, `${APP_URL}manifest.webmanifest`])); there is no assertion on assets/*.js, assets/*.css or icons/apple-touch-icon-180.png, icon-192.png, icon-512.png.
- Expected fix: Add the three icon URLs to the arrayContaining list. Also assert built.some(u => /\/assets\/[^/]+\.js$/.test(u)) and built.some(u => /\/assets\/[^/]+\.css$/.test(u)). The file is locked, so this needs the orchestrator to re-lock it.

