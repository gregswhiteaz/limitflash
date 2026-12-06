# Coverage gates: LimitFlash

| # | Gate | Status | Requirements produced | Notes |
|---|---|---|---|---|
| 1 | Purpose & goals | Clear | G-1..G-5; all REQs trace to a goal | Clear (confirmed Q-33..Q-39) of REQs |
| 2 | User classes & permissions | Clear | User classes table | Learner; casual visitor via public URL |
| 3 | Scope boundary | Clear | Out of scope, Waiting room | Q-5, Q-13, Q-29 |
| 4 | Glossary | Clear | Glossary | |
| 5 | Entities × CRUD × lifecycle | Clear | REQ-024, REQ-028, REQ-032, REQ-042, REQ-043 | Answer record (C on answer, R by stats, D on reset); card schedule (C first answer, U each answer, D reset); deck (C start, U answer, D end/discard); settings (U, kept on reset); lesson tick (C on finish, D reset); level unlock (C on unlock, D reset) |
| 6 | Events × states | Clear | REQ-019, REQ-023, REQ-028, REQ-034, REQ-053 | Answer/time-out/close/hide/update/reset × idle/in-deck/feedback |
| 7 | Edge & error cases | Clear | REQ-009.4, REQ-024.5, REQ-028.3, REQ-030.3, REQ-043.4, REQ-043.5, REQ-020.3 | Empty history, clock change, corrupt/unavailable storage, impossible focus combos |
| 8 | Business rules | Clear | REQ-002..REQ-009, REQ-017..REQ-019, REQ-024..REQ-026, REQ-031 | Examples in fit criteria |
| 9 | Data | Clear | REQ-001, REQ-042, REQ-043 | No export (Q-13) |
| 10 | Interfaces | Clear | REQ-011, REQ-029, REQ-051, REQ-053 | No external systems |
| 11 | Non-functional sweep | Clear | REQ-044..REQ-050 | Localization N/A (English only, single user); legal/gambling N/A (no money, practice only) |
| 12 | Constraints | Clear | REQ-048, REQ-051, REQ-052, REQ-054 | |
| 13 | Assumptions | Clear | A-1..A-4 | |
| 14 | Risks & TBDs | Clear | TBD register empty | |
| 15 | Operations & lifecycle | Clear | REQ-051..REQ-056 | No telemetry by design (REQ-049) |
