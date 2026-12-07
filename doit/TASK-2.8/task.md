File: /Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/tasks/task-2.8 - Block-every-request-to-another-origin.md

Task TASK-2.8 - Block every request to another origin
==================================================

Status: ○ To Do
Priority: Medium
Type: feature
Ordinal: 21000
Created: 2026-12-06 05:19 (UTC)
Updated: 2026-12-06 12:11 (UTC)
Labels: dream-limit-flash
Milestone: m-1
Parent: TASK-2 - Launch and choose
References: dreams/limit-flash/requirements.md
Documentation: doc-1, doc-2

Dependency Graph:
--------------------------------------------------
Depends on (1 direct, 3 total):
└─ TASK-2.2 - Reach the app on GitHub Pages after every green push to main [completed]
   ├─ TASK-1.1 - Bootstrap a self-checking project with CI [completed]
   └─ TASK-2.1 - Open Home and start a Basic drill [completed]
      └─ TASK-1.1 - Bootstrap a self-checking project with CI [completed] (shown above)

Dependents (1 direct, 1 total):
└─ TASK-2 - Launch and choose [To Do]

Description:
--------------------------------------------------
As a learner, I want the app to load nothing from any other website, so that nobody can track my practice and nothing leaks off my device.

REQ-049: no network request other than loading and updating the app's own files from its own origin. No analytics, tracking, fonts or scripts from other origins (049.1). A Content Security Policy limits scripts, styles, images and connections to the app's origin (049.2). GitHub Pages cannot set headers, so the CSP is a meta tag. Fit: e2e records all requests during a deck and finds only same-origin ones.

## Requirements covered
- REQ-049 (Should): Privacy — The app shall make no network request other than loading and updating its own files from its own origin.

Covers: REQ-049

## Notes
See limitholdem/tools/privacy/csp-plugin.ts (CSP injected before the precache hashes files) and its CSP-free e2e server switch. Inline styles from React need style-src handling; prefer CSS files over inline style attributes.

Plan key: E02-S09 · Dream: limit-flash

Acceptance Criteria:
--------------------------------------------------
- [ ] #1 Given the production build, When index.html is read, Then its Content Security Policy limits script-src, style-src, img-src and connect-src to 'self' with no other origin allowed [REQ-049.2]
- [ ] #2 Given the deployed build, When a page script tries to fetch from another origin or load a script or image from another origin, Then the browser blocks it and reports a CSP violation [REQ-049.2]
- [ ] #3 Given every request is recorded, When the learner opens Home and every screen registered in the route table (stub screens in this story's tests), Then every request is to the app's own origin; later screen stories keep this through the global DoD [REQ-049.1]
- [ ] #4 Given the production build output, When it is scanned for references to other origins, Then it contains no analytics, tracking, font or script URL from another origin [REQ-049.1]

Definition of Done:
--------------------------------------------------
- [ ] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #6 No new request to another origin is added [REQ-049.1]
- [ ] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

Implementation Notes:
--------------------------------------------------
From TASK-2.3: the CSP must allow the PWA manifest and icons (manifest-src 'self'; img-src 'self'). They are emitted at /limitflash/manifest.webmanifest and /limitflash/icons/*.png.

From TASK-2.4: the service worker /limitflash/sw.js needs CSP worker-src 'self' (or script-src 'self' as the fallback). The CSP plugin must rewrite index.html in transformIndexHtml, before precachePlugin's closeBundle hashes the build; otherwise the precache version will not match the deployed HTML.

