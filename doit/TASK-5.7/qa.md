# Q&A — TASK-5.7 (autopilot)

## Q-1 — Where does the route get the answer history for unlocked levels? (storage/security)
Recommended (a): StorageGate shares the answers it already loads and validates through a read-only StoredAnswersContext (default []); AdvancedDrill calls unlockedLevels(answers). No new IndexedDB call, write or stored format. Alternatives: (b) no storage, unlockedLevels([]) until deck stories; (c) re-read storage on drill open (async, loading state).
**Answer: auto-accepted (recommended)** — option (a). Security review will run (stored records now drive dealing).
