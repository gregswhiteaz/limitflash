---
id: doc-99
title: 'TASK-2.11: Recognise LimitFlash by its own logo icon'
type: other
created_date: '2026-12-08T04:35:00Z'
updated_date: '2026-12-08T04:35:00Z'
---
# TASK-2.11: Recognise LimitFlash by its own logo icon

Status: Done · Completed: 2026-12-07 · Epic: TASK-2 — Launch and choose · Milestone: m-2 · Requirements: REQ-050, REQ-055 · Branch: doit/TASK-2.11

## What was asked
As a learner, I want the installed app icon to show LimitFlash's own logo in the TLH Trainer family style, so I can tell it apart from TLH Trainer. ACs: (1) user signs off the logo; (2) icons at 180, 192, 512 px plus a maskable 512 px, each at its exact size; (3) the manifest lists 192, 512 and maskable 512, and the Apple touch icon is the 180 px one; (4) no "LF" placeholder icon remains. Spec: doit/TASK-2.11/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | Icon file names and URLs stay the same; the new file is `icons/icon-maskable-512.png`. "No LF placeholder remains" means no icon shows LF art. | yes | Rename to `logo-*.png` |
| A-2 | Maskable icon = logo resized to 410 px, centred on a black 512 px square. The other three are full-bleed resizes. | yes | Change the content ratio (72% is an alternative) |
| A-3 | Safe zone test: every maskable pixel more than 204.8 px (40%) from centre has each channel <= 48 (tolerates JPEG noise). | yes | Use an exact-black check (fails on JPEG noise) |
| A-4 | Resizing uses TLH's area-average (box) filter, no dependency. | yes | Nearest neighbour or bilinear |
| A-5 | `make-logo.ts` reads the TLH logo from `../limitholdem/src/assets/tlh-logo.jpg` (or an argv path). The TLH file is not copied into this repo. | yes | Commit a copy under `tools/pwa/` |
| A-6 | The preview sheet `compare.png` is 1024 x 512: TLH logo left, LimitFlash right. | yes | Add a masked-circle view |

## Clarifications and decisions
- Q-1 (auto-accepted): logo option A — the TLH emblem with LIMIT / FLASH wordmark and a gold bolt.
- Q-2 (auto-accepted): add `jpeg-js` 0.4.4 as an exactly pinned devDependency to decode the logo at build time (same pin as TLH).
- Q-3 (auto-accepted): re-pin the locked TASK-2.3 install-build test for the maskable entry and the inverted placeholder check; noted on TASK-2.3. No assertion was dropped.
- AC#1 sign-off: the user signed off on 2026-12-07 ("Totally sign off on the artwork, great job") after viewing `preview/compare.png`; recorded in qa.md. This also confirms reusing the TLH Trainer artwork is fine.
- `make-logo.ts` is a one-off that depends on fonts, so it has no automated test. The committed JPEG is what gets tested.

## What was built
- `src/assets/limitflash-logo.jpg` — new 512 x 512 baseline JPEG, the single source image.
- `tools/pwa/make-logo.ts` — one-off script that draws the logo from TLH's in Chromium (network aborted, TLH logo inlined) and writes the preview. Not part of the build.
- `tools/pwa/app-icons.ts` — "LF" renderer removed; TLH's `decodeLogo`, `resizeArea`, `padSquare` and `generateIcons` ported; `ICONS` gains `content` and the maskable 512 entry.
- `tools/pwa/install-plugin.ts` — reads the logo from the project root, emits the generated icons; the manifest lists each non-Apple icon with its own purpose (adds maskable).
- `package.json` / lockfile — `jpeg-js` 0.4.4. `tests/tooling/support/sandbox.ts` — sandbox builds copy `src/assets`.
- Tests: `tests/tooling/install-build.test.ts` (re-pinned) and `install-plugin.test.ts` (rewritten for the logo pipeline). `README.md` updated.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| Icon sizes and content | AC#2 | Pixel checks of 180, 192, 512 and maskable 512 against the logo; icon-512 is byte-identical to the decoded logo | Pass |
| Manifest / Apple touch | AC#3 | Manifest lists 192 any, 512 any, 512 maskable; apple-touch is the 180 px icon | Pass |
| No LF art | AC#4 | Inverted placeholder test | Pass |
| Maskable safe zone | AC#2 | Furthest bright pixel at r = 194.7 of 204.8 | Pass |
| Fail-closed edges | — | Missing, non-square or non-JPEG logo stops the build | Pass |
| Offline, update, privacy | — | Existing e2e tests | Pass |
| Logo sign-off | AC#1 | User sign-off (qa.md) | Pass |

- Gates: build-1 and fix-2 recorded. CI run 47986236175 and Tooling run 47986236127 are green.
- Judge round 1: PASS, 13/13. No send-backs.

## Review
No blocking findings (1 review round).

### Non-blocking review notes (deliberately not fixed)
- Code NIT: a redundant mean-difference check in the tests.
- Security NIT: `make-logo.ts` takes its input path from argv (one-off local script, no untrusted input).

## How to try it
- `npm test` runs the unit and tooling tests; `npm run build` then inspect `dist/icons/` and `dist/manifest.webmanifest`.
- Regenerate the logo (rarely needed): `npx tsx tools/pwa/make-logo.ts [path-to-tlh-logo.jpg]`.

## Run metrics
Questions asked: 0 (3 auto-accepted) · assumptions logged: 6 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0.

## Known limitations and follow-ups
None. The logo depends on the TLH Trainer artwork by design.

## Lessons for the factory (proposals — not applied)
None; the run had no failures or slow spots.
