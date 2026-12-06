# Q&A — TASK-1.1 (autopilot)

## Q-1: Is the app shell exempt from DoD#6 and DoD#9 (layout sweep doesn't exist until TASK-2.1)?
Options: (a) Yes, exempt — shell has no controls, Home replaces it in TASK-2.1 which creates the sweep and registers Home (Recommended) / (b) create a minimal layout sweep here / (c) scroll checks in the smoke spec.
**Answer: auto-accepted (recommended)** — (a). Record in task notes that DoD#6/#9 are satisfied vacuously by the shell (no controls; sweep arrives in TASK-2.1).

## Detective addition D-1: AC#3 red-probe without deleting branches
Autopilot may not delete branches (other than via a prune script, which this repo lacks). Instead of a throwaway `doit/TASK-1.1-red-probe` branch: on the story branch `doit/TASK-1.1`, push a commit that adds a deliberately failing unit test, watch that CI run fail (record run ID), then push a `git revert` of that commit and watch CI pass (record run ID). No force-push, no history rewrite, no branch deletion. The orchestrator performs the pushes; the Judge verifies the two run IDs and conclusions with `gh run view`.
**Answer: decided by orchestrator (assume, reversible).**
