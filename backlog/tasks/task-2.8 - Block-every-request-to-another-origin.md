---
id: TASK-2.8
title: Block every request to another origin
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
  - doc-88
parent_task_id: TASK-2
priority: medium
type: feature
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the app to load nothing from any other website, so that nobody can track my practice and nothing leaks off my device.

REQ-049: no network request other than loading and updating the app's own files from its own origin. No analytics, tracking, fonts or scripts from other origins (049.1). A Content Security Policy limits scripts, styles, images and connections to the app's origin (049.2). GitHub Pages cannot set headers, so the CSP is a meta tag. Fit: e2e records all requests during a deck and finds only same-origin ones.

## Requirements covered
- REQ-049 (Should): Privacy — The app shall make no network request other than loading and updating its own files from its own origin.

Covers: REQ-049

## Notes
See limitholdem/tools/privacy/csp-plugin.ts (CSP injected before the precache hashes files) and its CSP-free e2e server switch. Inline styles from React need style-src handling; prefer CSS files over inline style attributes.

Plan key: E02-S09 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the production build, When index.html is read, Then its Content Security Policy limits script-src, style-src, img-src and connect-src to 'self' with no other origin allowed [REQ-049.2]
- [x] #2 Given the deployed build, When a page script tries to fetch from another origin or load a script or image from another origin, Then the browser blocks it and reports a CSP violation [REQ-049.2]
- [x] #3 Given every request is recorded, When the learner opens Home and every screen registered in the route table (stub screens in this story's tests), Then every request is to the app's own origin; later screen stories keep this through the global DoD [REQ-049.1]
- [x] #4 Given the production build output, When it is scanned for references to other origins, Then it contains no analytics, tracking, font or script URL from another origin [REQ-049.1]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #6 No new request to another origin is added [REQ-049.1]
- [x] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. tools/privacy CSP plugin (transformIndexHtml, before precache hashing) with the Q-1 directive list
2. Playwright global bypassCSP; e2e/privacy.spec.ts: route journey recording requests + blocking probe with negative control
3. Build-scan vitest for third-party URLs; deployed.spec CSP block (Q-3); sandbox copies tools/privacy; README; gates

Full spec: doit/TASK-2.8/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-2.3: the CSP must allow the PWA manifest and icons (manifest-src 'self'; img-src 'self'). They are emitted at /limitflash/manifest.webmanifest and /limitflash/icons/*.png.

From TASK-2.4: the service worker /limitflash/sw.js needs CSP worker-src 'self' (or script-src 'self' as the fallback). The CSP plugin must rewrite index.html in transformIndexHtml, before precachePlugin's closeBundle hashes the build; otherwise the precache version will not match the deployed HTML.

Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-2.8/qa.md. deployed.spec.ts re-pinned additively under TASK-2.2.

Build: tools/privacy/csp-plugin.ts (Q-1 CSP via transformIndexHtml before precache), Playwright global bypassCSP, e2e/privacy.spec.ts (route journey + blocking probe with negative control), build-scan acceptance test, deployed.spec CSP block, README; gate PASS (scope ~480 lines vs 380, warning).

Locked test touched by TASK-2.15 (auto-accepted): palette tokens; colour checks re-pinned to tokens with token-value assertions, or a test appended; nothing dropped.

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
Added a build-only meta Content-Security-Policy (same origin only) to index.html through tools/privacy/csp-plugin.ts, injected before the precache hash. Proven by a build scan with no third-party URLs, a Chromium and WebKit probe that blocks and reports cross-origin fetch, script and image loads, and a journey over Home and every route with only same-origin requests and 0 violations. Also a deployed-site CSP check. Judge r1 PASS 9/9, CI green. Review assumptions A-1..A-6 (probe origin, allowed w3.org and react.dev strings, global bypassCSP for other specs). Scope was about 480 lines against 380. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
