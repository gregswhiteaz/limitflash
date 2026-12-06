# Fix brief — TASK-4.1 (review round 1)

Fix exactly these items. Nothing else: no MINOR/NIT changes, no refactors, no new features.
Acceptance tests and the spec are locked. If an item is wrong or impossible, write blocked.json and stop.

## 1. [MAJOR] src/ui/BasicDrill.test.tsx:ac6-textcontent-word-boundary-blind-spot (code review)
- Where: src/ui/BasicDrill.test.tsx:559
- Problem: The SPEC-07 (AC#6) text check runs the banned-word regex on el.textContent. textContent joins sibling elements with no separator, so a banned word in its own element directly next to other text has no \b boundary and is not detected. A seat badge <span>BTN</span> placed after the h1, a 'Seat' label before the cards, or a sixth answer button 'Call' after 'Trash' would all pass the test. The check only catches banned words that come after a space or punctuation inside one text run.
- Evidence: node: the regex returns false for 'Basic drillBTNQ♠J♥Which tier is this hand?PremiumStrongPlayableSpeculativeTrash', '...SpeculativeTrashCall' and 'Basic drillSeatQ♠', and true only for '...Facing a raise'.
- Expected fix: Test each text node separately, or join them with a separator before matching. For example, collect text nodes with document.createTreeWalker(el, NodeFilter.SHOW_TEXT) and match the regex against nodes.map(n => n.textContent).join(' '). You can also check that every element's own text fails the regex. Keep the same regex and the role=img and svg/img/canvas checks.

