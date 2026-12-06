# Changes: TASK-2.4

## Created
- `tools/pwa/precache-plugin.ts` — build plugin (`limitflash-precache`, build only, `enforce: 'post'`): lists `dist/`, hashes it into a version and writes `dist/sw.js` from the template. Port of TLH's plugin.
- `src/pwa/service-worker.js` — worker template: install precache with `cache: 'reload'`, activate deletes older `limitflash-precache-*` caches and claims clients, cache-first fetch with navigations answered by `index.html`.
- `src/pwa/register-service-worker.ts` — registers `<base>sw.js` with scope `<base>` after load, production only; failures swallowed.
- `src/pwa/service-worker.test.ts` — unit tests for install/activate/fetch (SPEC-05, SPEC-06).
- `src/pwa/register-service-worker.test.ts` — unit tests for registration (SPEC-07).
- `tests/tooling/precache-plugin.test.ts` — unit tests for the plugin helpers and hooks (SPEC-08).
- `e2e/support/offline.ts` — shared e2e helpers: `APP_URL`, `waitForServiceWorkerControl`, `cachedUrls`, `recordNetwork`, `relaunchOffline`.
- `e2e/offline.spec.ts` — acceptance journey: build holds index.html, manifest, the three icons, assets/*.js and assets/*.css; cache equals build, worker scope/script, offline relaunch, every screen and a grade from the cache (SPEC-01..04).
- `e2e/offline-launch.slow.spec.ts` — opt-in 2 s offline launch timing (SPEC-03).

## Modified
- `src/main.tsx` — import and call `registerServiceWorker(browserServiceWorkerHost())`.
- `vite.config.ts` — register `precachePlugin()` after `installPlugin()`.
- `eslint.config.js` — service-worker globals for `src/pwa/service-worker.js`.
- `playwright.config.ts` — `serviceWorkers: 'block'` by default (D-4), with a comment naming the two specs that allow them.
- `tests/tooling/support/sandbox.ts` — copy `src/pwa` into the sandbox.
- `README.md` — "Offline" paragraph at the end of Deployment (SPEC-10).

## Dependencies
- None.
- CI run 47648462058 on 955db38
- Tooling run 47648462102 on 955db38

## SPEC-11 live evidence (orchestrator, post-merge)
- Main at 5ffdde9; CI run 47672286922 green through "Smoke test the deployed site" (deploy to GitHub Pages success); Tooling 47672286923 green.
- Ran the SPEC-11 script from the repo root with `LIVE_URL=https://gregswhiteaz.github.io/limitflash/`, exit 0:
```
{"browser":"chromium","scope":"https://gregswhiteaz.github.io/limitflash/","script":"https://gregswhiteaz.github.io/limitflash/sw.js","offlineHomeMs":33,"failed":[]}
{"browser":"webkit","scope":"https://gregswhiteaz.github.io/limitflash/","script":"https://gregswhiteaz.github.io/limitflash/sw.js","offlineHomeMs":28,"failed":[]}
```
