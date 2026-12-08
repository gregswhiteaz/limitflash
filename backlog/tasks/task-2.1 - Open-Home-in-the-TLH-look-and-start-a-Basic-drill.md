---
id: TASK-2.1
title: Open Home and start a Basic drill
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-10
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to start a Basic drill from Home as soon as the app opens, so that I can drill the moment I launch LimitFlash.

Walking-skeleton Home: when the app opens it shows Home (REQ-010). Home's entries come from a route table (entry: id, label, path, order); in M1 only the Basic drill entry is registered, and the full ordered list comes in E02-S03. The Basic drill screen itself is built by E04 (same wave); here it is exercised through the route table, with a stub screen in tests. This story also creates the shared e2e helpers (axe scan, 320-1440 px scroll-width check) that later screens reuse. TLH palette and type (REQ-050.1) are E02-S15.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.
- REQ-049 (Should): Privacy — The app shall make no network request other than loading and updating its own files from its own origin.

Covers: REQ-010, REQ-046, REQ-047, REQ-049

## Notes
Use system fonts only (no web fonts). Keep the route table the single source for Home entries so each later screen adds one registration line.

Plan key: E02-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a first visit to the app, When it opens, Then Home is shown with the heading "LimitFlash" and one entry per activity registered in the route table (in M1 only Basic drill, registered by TASK-4.1; a stub screen in this story's tests) [REQ-010.1]
- [x] #2 Given the Basic drill screen is registered in the route table (a stub screen in tests), When the learner picks Basic drill on Home, Then that screen opens and the learner can return to Home from it [REQ-010.1]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 The shared layout sweep exists (one e2e spec that visits every screen and stub state registered with it and runs the axe scan, the 320-1440 px scroll-width check and the 44 x 44 CSS px control check), and Home passes all three (zero axe violations in Chromium and WebKit; scroll width never exceeds viewport at 320, 375, 390, 1280 and 1440 px) [REQ-046.1, REQ-047.2]
- [x] #2 An e2e that records every request while Home loads finds only requests to the app's own origin [REQ-049.1]
- [x] #3 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #4 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #5 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #6 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #7 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #8 No new request to another origin is added [REQ-049.1]
- [x] #9 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #10 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Route table (ROUTES, empty in production) + hash routing via useSyncExternalStore; shell-drawn Back to Home
2. Home: h1 + Activities nav of full-width >=44 px link rows, omitted when empty; layout CSS only
3. happy-dom component tests for pick-and-return with a stub table
4. e2e/layout-sweep.spec.ts: axe, scroll width 320-1440, 44 px controls, drill-card fit flag, same-origin requests; Home registered; self-test probes at 375x667 only

Full spec: doit/TASK-2.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: route table + hash routing, Home with Activities nav (empty in production), shell Back to Home, happy-dom component tests, shared layout sweep e2e (axe, 320-1440 scroll, 44 px, drill-card flag, same-origin) with Home registered; gate PASS. Recorded deviations: SPEC-12 probe fixtures gain <!doctype html> (quirks mode made the check unfailable); SPEC-13 probe uses port 65535 (WebKit drops bad port 9 before any request event).

Recorded deviation: Tooling run 47624180766 failed (sandbox copied app files one by one, missing new src/ui files); fix brief O-1 changes tests/tooling/support/sandbox.ts (TASK-1.1-owned, unlocked with reason) to copy src/ui and e2e/support.

Step 6a: [infra] coverage probe follow-up created as TASK-1.13 (would plausibly cause red Tooling). NIT layout.ts:93 not tracked.

e2e/layout-sweep.spec.ts unlocked for TASK-4.1 (spec D-2/D-5; re-pin, check count kept).

e2e/layout-sweep.spec.ts unlocked for TASK-6.1 (feedback + Continue; re-pin, check count kept).

Locked test e2e/layout-sweep.spec.ts unlocked for TASK-2.9 Q-1 (append-only edit, auto-accepted in autopilot).

Locked test e2e/layout-sweep.spec.ts unlocked for TASK-2.7 (append-only: four sweep states + one import; auto-accepted in autopilot).

Locked test(s) unlocked by TASK-3.1 Q-3 (auto-accepted, autopilot): Learn added to production Home; append-only/count-update edits only, no assertion removed. See doit/TASK-3.1/qa.md.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

TASK-6.2 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for additive changes only (two waits + one new feedback state).

TASK-6.3 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.5: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.6: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-3.2: e2e/layout-sweep.spec.ts unlocked for additive lesson-practice states.

TASK-3.3: e2e/layout-sweep.spec.ts unlocked for one additive state.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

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
Home now renders the LimitFlash heading plus an Activities nav built from a route table (src/ui/routes.ts, hash URLs, exact match, unknown hash shows Home). Routed screens get a shell 'Back to Home' link. The production table is empty until TASK-4.1 registers Basic drill, so the journey is proven with stubs in happy-dom tests. Also added the shared layout sweep (e2e/layout-sweep.spec.ts + e2e/support/layout.ts: axe, no h-scroll 320-1440, 44px targets, own-origin requests, drill-card fit) with Home registered and 4 self-test probes. Verified: npm test 58 passed, e2e 38 passed/16 skipped, test:tooling 18 passed, lint/typecheck clean, CI and Tooling green on 5aec227, judge PASS round 1. Tooling went red after review 1 (sandbox copied files one by one) and was fixed in sandbox.ts. Review: Q-1..Q-3 (happy-dom, hash URLs, Home UX) were auto-accepted in autopilot, plus A-1..A-10 and deviations (SPEC-12 doctype, SPEC-13 port 65535, O-1 sandbox). Follow-up [infra]: coverage.test.ts 'overall below 70%' probe will fail once covered src/ui exceeds ~230 lines.
<!-- SECTION:FINAL_SUMMARY:END -->
