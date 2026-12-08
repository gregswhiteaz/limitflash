---
id: TASK-2.3
title: Install LimitFlash as an app on my Mac and iPhone
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-22
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to install LimitFlash as a standalone app on each of my devices, so that it opens like a native app without browser controls.

REQ-011: the manifest names the app "LimitFlash", sets display standalone and provides icons at 192 and 512 px plus an Apple touch icon at 180 px (011.1). Chrome on macOS offers Install (011.2). Safari on macOS adds it with File > Add to Dock and Safari on iOS with Share > Add to Home Screen; both open without browser controls (011.3). Until the REQ-055 logo icons exist, placeholder icons (the text "LF" on the app colour) are present at 180, 192 and 512 px (011.4). Fit: build test of the manifest and icon files; manual install on both devices recorded here.

## Requirements covered
- REQ-011 (Must): Installable app — The app shall be installable as a standalone app named "LimitFlash" on a Mac and an iPhone.
- REQ-051 (Must): Hosting and deployment — The app shall be built by GitHub Actions and deployed to GitHub Pages from a public repository on every push to main whose checks pass.

Covers: REQ-011, REQ-051

## Notes
TLH Trainer emits the manifest and icons from a Vite plugin (limitholdem/tools/pwa/install-plugin.ts, app-icons.ts); the placeholder icons can be generated the same way.

Plan key: E02-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the production build, When the manifest is validated, Then name is "LimitFlash", display is "standalone", it lists icons of 192 x 192 and 512 x 512 px, and index.html links an Apple touch icon of 180 x 180 px [REQ-011.1]
- [x] #2 Given the production build, When the icon files are read, Then placeholder icons showing "LF" on the app colour exist at exactly 180, 192 and 512 px and every icon the manifest or index.html names exists [REQ-011.4]
- [x] #3 Given the deployed site under /limitflash/, When the manifest's start_url and scope are read, Then both point inside /limitflash/ [REQ-011.1, REQ-051.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 Manual release check, recorded in this story with date and browser version: in current Chrome on macOS the deployed site offers Install and the installed app opens in its own window without browser controls [REQ-011.2]
- [ ] #2 Manual release check, recorded with date and browser version: in Safari 17+ on macOS, File > Add to Dock adds the app and it opens from the Dock without browser controls [REQ-011.3]
- [ ] #3 Manual release check, recorded with date and iOS version: in Safari on iOS, Share > Add to Home Screen adds the app and it opens from the Home Screen without browser controls [REQ-011.3]
- [x] #4 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #5 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #6 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #7 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #8 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #9 No new request to another origin is added [REQ-049.1]
- [x] #10 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #11 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. tools/pwa: a dependency-free PNG encoder and LF placeholder icons (180/192/512) in the app colour
2. A Vite build plugin that writes manifest.webmanifest (name LimitFlash, standalone, start_url/scope/id set to base) and the icons, and adds manifest and apple-touch-icon links to index.html
3. vite.config wiring; tsconfig includes tools; the sandbox copies tools/pwa
4. Tooling build tests for the manifest, icon sizes and pixels, and links
5. README install note; after merge, curl the live manifest (SPEC-07); manual installs deferred to TASK-2.16

Full spec: doit/TASK-2.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
DoD#1-3 (manual installs) stay unticked at Done; their proof moved to TASK-2.16 (verification-only, done by the user).

Step 6a: TASK-2.16 created (manual installs); TASK-2.8 CSP note added. J-1-01, J-1-02 and the sandboxEnv export are below the bar (doc-22). Done with DoD#1-3 unticked by design.

Locked tests/tooling/install-build.test.ts re-pinned by TASK-2.11 Q-3 (auto-accepted): maskable icon added, URL count 4->5, LF-colour test replaced by logo-match + inverted not-LF test; nothing dropped.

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
Added a build-time web app manifest, three LF placeholder icons and the head links, so Chrome and Safari can install the app. Merged at 45e03e7; main CI and Tooling are green; live manifest and icons verified; judge round 2 PASS 10/10. The manual installs (DoD#1-3, REQ-011.2/011.3) were NOT done and stay unticked; their proof is in TASK-2.16, which the user does. SPEC-08 PASS only means the deferral is recorded. Review: A-8 (Chrome may not offer Install until the TASK-2.4 service worker exists) and Q-1 colours (auto-accepted). TASK-2.8 needs CSP manifest-src/img-src (noted).
<!-- SECTION:FINAL_SUMMARY:END -->
