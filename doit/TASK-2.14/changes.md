# Changes — TASK-2.14

- `LICENSE` — new all-rights-reserved notice, holder GS White, 2026, no email (SPEC-01, Q-1).
- `README.md` — new `## Install the app` section after `## Setup` with Mac Chrome/Safari and iPhone Safari steps (SPEC-02).
- `tests/docs.acceptance.test.ts` — new acceptance test: LICENSE wording, setup and install section, every `package.json` script listed in the README, and the unlisted-script check (SPEC-01..04). Review r1 MINOR: Chrome needle is now `click Install in the address bar` (the bare `Install` matched the heading).
- `package.json` — `"license": "UNLICENSED"` (Q-2).
- `package-lock.json` — `"license": "UNLICENSED"` in `packages[""]` (Q-2).

No new dependencies.
