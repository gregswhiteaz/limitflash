---
id: TASK-2.11
title: Recognise LimitFlash by its own logo icon
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-2.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-99
parent_task_id: TASK-2
priority: medium
type: feature
ordinal: 83000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want LimitFlash's installed icon to show its own logo in the TLH Trainer family style, so that I can tell it apart from TLH Trainer on my Dock and Home Screen.

REQ-050.3: the logo is a LimitFlash variant of the TLH Trainer logo (limitholdem/src/assets/tlh-logo.jpg), used for the app icons; user sign-off on the logo. REQ-055.1: icons exist at 180, 192 and 512 px plus a maskable 512 px icon, generated from the logo; build test checks each file and size. These replace the REQ-011.4 placeholders.

## Requirements covered
- REQ-050 (Should): Look and feel — The app shall use TLH Trainer's visual style and a sibling logo.
- REQ-055 (Should): App icons and manifest assets — The app shall ship icon files generated from the LimitFlash logo for every size the manifest and Apple touch icon name.

Covers: REQ-050, REQ-055

## Notes
Generate sizes from one source image at build time like limitholdem/tools/pwa/app-icons.ts; keep the maskable icon's artwork inside the safe zone.

Plan key: E02-S10 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the LimitFlash logo, When the user reviews it beside the TLH Trainer logo, Then the user signs off that it is a LimitFlash variant of the TLH Trainer logo (sign-off recorded in this story) [REQ-050.3]
- [x] #2 Given the production build, When the icon files are checked, Then icons generated from the LimitFlash logo exist at 180, 192 and 512 px plus a maskable 512 px icon, each at its exact size [REQ-055.1]
- [x] #3 Given the production build, When the manifest is read, Then its icons are the logo icons at 192 and 512 px plus the 512 px icon with purpose "maskable", and index.html's Apple touch icon is the 180 px logo icon [REQ-055.1, REQ-050.3]
- [x] #4 Given the production build, When the icon files are listed, Then none of the "LF" placeholder icons remains [REQ-050.3]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 Logo source file is committed under src/assets with the generator that produces the icon sizes
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. tools/pwa/make-logo.ts (one-off, Playwright Chromium) -> src/assets/limitflash-logo.jpg + preview/compare.png
2. Port TLH icon pipeline (decodeLogo, resizeArea, padSquare, generateIcons) with jpeg-js; 180/192/512 + maskable 512; drop LF renderer
3. Manifest maskable entry; sandbox CONFIG_DIRS adds src/assets
4. Re-pin install-build.test.ts (Q-3); icon/size/safe-zone tests; README
5. AC#1 stays unticked pending user sign-off

Full spec: doit/TASK-2.11/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-2.11/qa.md. AC#1 needs the user's logo sign-off; reuse of TLH artwork flagged for confirmation.

Build: limitflash-logo.jpg (option A) from make-logo.ts; TLH icon pipeline ported with jpeg-js 0.4.4; 180/192/512 + maskable 512; LF renderer removed; Q-3 re-pin; previews in doit/TASK-2.11/preview/. Gate PASS. AC#1 pending user sign-off.

AC#1: user signed off on the logo artwork 2026-12-07 ("Totally sign off on the artwork, great job") after viewing preview/compare.png; recorded in doit/TASK-2.11/qa.md.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Replaced the LF placeholder icons with icons generated from a new LimitFlash logo (TLH emblem, LIMIT/FLASH wordmark, gold bolt) committed at src/assets/limitflash-logo.jpg. Build now emits 180, 192, 512 and maskable 512 PNGs; manifest lists 192, 512 and maskable 512; apple-touch is the 180 px icon. Verified: pixel checks against the logo, maskable safe zone (r=194.7 of 204.8), fail-closed on bad logo, e2e offline/update/privacy; judge PASS 13/13; CI and Tooling green. User signed off the artwork 2026-12-07. Review assumptions A-1..A-6 (jpeg-js 0.4.4 devDependency; locked TASK-2.3 test re-pinned). make-logo.ts is a one-off with no automated test. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
