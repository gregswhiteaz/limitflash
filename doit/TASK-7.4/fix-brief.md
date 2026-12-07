# Fix brief — TASK-7.4 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] src/ui/deck-view.tsx:tap-guard-attribute-flakes-locked-innerhtml-test (code review)
- Where: src/ui/deck-view.tsx:49
- Problem: DeckSummary calls useTapGuard(actions, true), which sets data-tap-guard on .deck-actions at mount and removes it via a real 500 ms timer. The locked TASK-7.3 test snapshots el.innerHTML at the end screen (after expectEnded awaits store reads), then does key presses, a click and a settle (20 real setTimeout(0) ticks), then asserts innerHTML is equal. If the 500 ms expiry lands between the snapshot and the compare, the attribute vanishes and the test fails. It runs for both modes under coverage.
- Evidence: deck-progress.acceptance.test.tsx:319-328 uses real timers (settle at :63). Snapshot-to-compare spans roughly 20-80 ms normally, and guard start is only about 30-100 ms before the snapshot. Failure needs a >300 ms event-loop stall or CPU contention in that window, so it is unlikely on a quiet machine but plausible on loaded CI with coverage. The cost is an intermittent red on a locked test, and the fix is cheap. The gate passed once, which does not rule it out.
- Expected fix: Keep the guard out of the DOM for DeckSummary. Hold a useRef(true) armed flag cleared by a 500 ms setTimeout in a useEffect, and have both handlers ignore clicks with event.detail > 0 while it is set (keyboard activation, detail 0, still works). Drop the .deck-actions[data-tap-guard] pointer-events rule and the isGuardedTap/useTapGuard use in deck-view.tsx. innerHTML is then identical before and after expiry. The locked summary tests do not mention data-tap-guard, so nothing else is affected. Alternatively, put the attribute on an element outside the drill's container, but that breaks closest().

