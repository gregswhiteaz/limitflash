# Fix brief — TASK-4.4 (judge round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. SPEC-04 failed
- Expected: AC#5: on the feedback, Enter or Space held with Ctrl, Cmd or Alt deals no new card and is not prevented, wherever focus is (focus is on Continue by default).
- Actual: With Continue focused (its default state after answering), Ctrl+Space, Alt+Space and Cmd+Space deal the next card. The button's native Space activation fires a click (detail 0, modifier flag set) and the feedback continues.
- Observed via: run command (vite preview), Playwright keyboard.press('Control+Space'/'Alt+Space'/'Meta+Space') in Chromium and WebKit

## 2. [HIGH] J-1-01
- Problem: Expected: on the Basic feedback with the default focus on Continue, pressing Ctrl+Space, Alt+Space or Cmd+Space deals no new card, and the key's default is not prevented (AC#5). Actual: in Chromium and WebKit, each of these deals the next card. Continue's native Space activation produces a keyboard click (detail 0, with ctrlKey/altKey/metaKey true) that continues. Ctrl/Alt/Cmd+Enter already behave correctly. The acceptance test misses this because it only dispatches on document.body, never with Continue focused.
- Expected fix: A keyboard-activated click on Continue or the feedback (detail 0) with Ctrl, Cmd or Alt held must not continue, and the keydown should still not be prevented. Add a test with Continue focused, pressing Space with each modifier. This applies to Advanced feedback too, since it shares Feedback.

## 3. End-to-end run failed
- Expected: Keys 1-5 (top row and numpad) pick and grade the right tier. Badges 1-5 are visible, names are tier names and aria-keyshortcuts is set. 0/6/F do nothing. Tab reaches every control with a visible ring and Enter/Space pick. On feedback, Ctrl/Cmd/Alt with Enter or Space neither continue nor are prevented, and plain Enter continues. Lesson practice answers once. Digits during feedback do nothing. axe reports 0 and the buttons fit at 320.
- Actual: Everything matches except one case. After an answer, focus sits on the Continue button. Pressing Ctrl+Space, Alt+Space or Cmd+Space then deals a new card in both Chromium and WebKit, through the button's native Space activation: the click arrives with detail 0 and ctrlKey/altKey/metaKey true. Ctrl/Alt/Cmd+Enter correctly stay on the feedback. With focus on the body, modifier+Space also stays. Everything else passes: top-row and numpad digits (key '1'-'5' with code NumpadN) pick and grade the right tier; the deck progress advances; 0, 6, f, F and modifier+digit do nothing and are not prevented; digits during feedback do nothing; Tab reaches Back to Home, End deck and the 5 answers with an outline 'auto' ring (1px in Chromium, 3px in WebKit); Enter and Space on a focused answer pick it; lesson 1 practice with '3' then '1' shows Your pick Playable and stores exactly one new record; axe reports 0 violations on the card and on the feedback at 320; the buttons are 288x44 with no overflow; there is no horizontal scroll; the badge does not overlap the label.

