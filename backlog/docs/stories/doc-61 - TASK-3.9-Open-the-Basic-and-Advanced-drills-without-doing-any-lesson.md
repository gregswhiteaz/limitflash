---
id: doc-61
title: 'TASK-3.9: Open the Basic and Advanced drills without doing any lesson'
type: other
created_date: '2026-12-07T08:52:00Z'
updated_date: '2026-12-07T08:52:00Z'
---
# TASK-3.9: Open the Basic and Advanced drills without doing any lesson

## What it was
A guard test that proves a fresh install can open and answer the Basic and Advanced drills without finishing any lesson. Lessons must never lock or interrupt a drill.

## What was built
Test-only. No `src/` change and no new dependencies.
- `e2e/drills-without-lessons.spec.ts` runs in Chromium and WebKit at 375x667.
- The journey starts on a fresh install with Learn marked "Start here". It opens Basic and answers Premium, goes back, then opens a level-1 Advanced card and answers Raise.
- It asserts that no dialog, alertdialog, `<dialog>` or lesson text appears, that every answer button is enabled, and that requests stay same-origin.

## Assumptions (please review)
| # | Assumption | Why |
|---|---|---|
| A-1 | The Advanced leg runs in the same journey, after the Basic answer. The store then holds one `basic` record, which still counts as "no lesson completed" because levels ignore non-advanced and non-focus answers. A truly fresh Advanced open is also covered by the layout sweep. | One journey under Lean CI. |
| A-2 | "No prompt or block about lessons" means: the drill URL hash, h1 and 2 hole cards show after one click, answer buttons are enabled, there is no dialog or alertdialog, and the app text doesn't match `/lesson/i`. | It is observable and independent of the browser. |
| A-3 | "Level 1 Advanced card" means an unopened-pot action line ("You're first to act" or "Folded to you") with only fold markers. | It holds for any seed, so the clock needn't be fixed. |

No questions were asked.

## Verification
- Judge round 1: PASS, 2/2 items. The judge ran a mutation check, and the guard failed when a lesson gate or an alert dialog was injected. It also covered opening Advanced first on a fresh install.
- Code review round 1: no findings. The reviewer couldn't write files, so the orchestrator saved its JSON.
- Security review skipped because the change is test-only.

## Non-blocking review notes
None.

## Follow-ups
- The Focus drill guard belongs to E03-S11 (M3), which is planned work. No new task is needed.

## Lessons for the factory
None. The reviewer's missing write access was handled by the orchestrator.
