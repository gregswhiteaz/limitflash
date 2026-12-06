---
id: doc-22
title: 'TASK-2.3: Install LimitFlash as an app on my Mac and iPhone'
type: other
created_date: '2026-12-06T11:57:00Z'
updated_date: '2026-12-06T11:57:00Z'
---
# TASK-2.3: Install LimitFlash as an app on my Mac and iPhone

Status: Done (manual installs pending in TASK-2.16) · Completed: 2026-12-06 · Epic: TASK-2 — Launch and choose · Milestone: m-1 · Requirements: REQ-011.1, 011.2, 011.3, 011.4, 051.2 · Branch: doit/TASK-2.3

## What was asked
The production build gets a web app manifest and "LF" placeholder icons, so Chrome on macOS can install the app and Safari on macOS and iOS can add it as a standalone app. Spec: doit/TASK-2.3/spec.md.

**Not done here:** the manual installs (DoD#1-3, REQ-011.2/011.3) were not performed. They stay unticked. Their proof is in TASK-2.16, which the user does.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| Q-1 | App colours auto-accepted in autopilot, not decided by the user: icon `#2f6b4f` with "LF" in `#f2f3f5`; manifest colours `#0e0f12` | yes | Change the constants in `tools/pwa/install-plugin.ts` (TASK-2.15 brings the palette) |
| A-1 | Letters are five rectangles on a 20x20 grid, not font text | yes | TASK-2.11 replaces the art |
| A-2 | Fixed file names with no hashes: `manifest.webmanifest`, `icons/icon-192.png`, `icon-512.png`, `apple-touch-icon-180.png` | yes | Rename in plugin |
| A-3 | Plugin is build-only: no manifest in `npm run dev` | yes | Drop `apply: 'build'` |
| A-4 | Only the manifest and apple-touch-icon links are injected; no `theme-color` or `apple-mobile-web-app-*` meta | yes | Add with TASK-2.15 |
| A-5 | `id` is `/limitflash/`, the same as `start_url` | yes, but an installed app would count as a new app | Omit `id` |
| A-6 | `short_name` is `LimitFlash` | yes | Edit manifest |
| A-7 | Manifest icons are `purpose: any`, PNG; the 180 px icon is linked from HTML only | yes | List it in the manifest |
| **A-8** | **Chrome on macOS offers Install without a service worker.** This is unproven. Chrome may not offer Install until the TASK-2.4 service worker exists | yes | If DoD#1 finds no Install offer, re-check it after TASK-2.4 ships |
| A-9 | Build tests live in the tooling group (`npm run test:tooling`), not `npm test` | yes | Move to `tests/pwa/` |

Decision D-1: a hand-written Vite plugin with no new dependency (`vite-plugin-pwa` is not used).

## What was built
- `tools/pwa/app-icons.ts` (new): "LF" renderer and a deterministic PNG encoder (`node:zlib` only).
- `tools/pwa/install-plugin.ts` (new): the build-only Vite plugin. It emits the manifest and three icons and injects the two head links. Every URL comes from Vite's `base` (`/limitflash/`).
- `vite.config.ts` registers `installPlugin()`. `tsconfig.json` includes `tools`.
- `tests/tooling/support/sandbox.ts` copies `tools/pwa` and exports `sandboxEnv`.
- `tests/tooling/install-build.test.ts` (acceptance) and `install-plugin.test.ts` (unit), both new.
- `README.md`: "Install as an app" paragraph under Deployment.
- No new dependency and no `src/` change.

## How it was verified
| SPEC item | Verification | Result |
|---|---|---|
| SPEC-01..06 | Real production build in a temp dir (manifest, icons, pixels, head links) and unit tests (renderer, PNG, plugin follows `base`) | PASS (judge round 1) |
| SPEC-07 | Live site after merge: manifest `start_url`/`scope`/`id` = `/limitflash/`; icons return 200 `image/png`; both head links present in live `index.html` | PASS (round 2) |
| SPEC-08 | Manual installs deferred to TASK-2.16 | PASS means only that the deferral is recorded. The installs were NOT done |
| SPEC-09, 10 | Gates and README | PASS |

- Merged to main at 45e03e7. Main CI 47646057545 deployed it (6 jobs green). Tooling 47646057549 passed.
- Judge round 1: every provable item passed; SPEC-07 was post-merge and SPEC-08 deferred. Round 2: PASS 10/10.
- Full evidence: `doit/TASK-2.3/changes.md`.

## Review
Round 1: nothing blocking.

### Non-blocking review notes
- MINOR (J-1-01): the F-stem sample point overlaps the middle bar. The unit test's full pixel map catches a missing stem, and the judge checked the live pixels.
- MINOR (J-1-02): Vite warns about its native config loader and extensionless imports. No effect today; it matters only on a future Vite major.
- NIT: `sandboxEnv` is now exported. This is fine.

## How to try it
`npm run build && npm run preview`, then open `/limitflash/manifest.webmanifest`. `npm run test:tooling` runs the build tests. To install, follow TASK-2.16.

## Run metrics
Questions: 1 (auto-accepted) · assumptions: 9 · review rounds: 1 · judge rounds: 2 · gate runs: 3 · escalations: 0.

## Known limitations and follow-ups
- [trainer] Manual installs on Mac Chrome, Safari Dock and iPhone Home Screen: owned by TASK-2.16 (created). If Chrome shows no Install offer, re-check after TASK-2.4 (A-8).
- [trainer] CSP needs `manifest-src 'self'` and `img-src 'self'`: noted on TASK-2.8 (done).
- Placeholder icons and colours are replaced by TASK-2.11 and TASK-2.15.
- Not tracked (below the bar): J-1-01, J-1-02 and the `sandboxEnv` export.

## Lessons for the factory (proposals — not applied)
- The orchestrator's first gate run printed FAIL while `gates/fix-2.json` recorded PASS, and a re-run passed (same as TASK-2.2). Read `gates/*.json` before acting, and fix the printed summary so it matches the JSON.
- `doit.py verdict` treats a deferred item as failed. Judge round 2 had to define SPEC-08's PASS as "deferral recorded", and the orchestrator filtered DoD#1-3 out of `check_args`. Give the verdict a "deferred" status.
