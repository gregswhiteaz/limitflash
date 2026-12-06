# Q&A — TASK-6.1 (autopilot)

Both ask items were decided by the orchestrator in autopilot by taking the Recommended option. The user did not answer them.

## Q-1 (D-1) Feedback text
**Answer: auto-accepted (recommended).**
- The grade line stays exactly as TASK-4.1 has it: `Correct` / `Acceptable` / `Wrong` / `Wrong — Major`.
- Two answer lines follow, labelled `Your pick` and `Hand's tier`.
- The button reads `Continue`.
- The block is `<section aria-label="Feedback">`.

## Q-2 (D-2) Feedback interaction
**Answer: auto-accepted (recommended).**
- The tap area is the feedback block only.
- Focus moves to Continue, which has `aria-describedby` pointing at the grade and answer lines.
- Enter or Space continues unless another control has focus.
- Key repeats are ignored and their default is prevented.
- Nothing continues on a timer.

## Detective notes (orchestrator)
- Re-pins of the locked tests are stronger, not looser:
  - In BasicDrill.test.tsx, "0 buttons" becomes "buttons exactly ['Continue']".
  - The journey gains a Continue step and a keyboard round.
- Accepted:
  - D-3: extend the single journey; deployed.spec.ts unchanged.
  - D-4: one click handler on the section.
