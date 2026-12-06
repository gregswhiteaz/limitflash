// Test-only browser entry (TASK-2.5 D-5): exposes the storage interface to e2e/storage-restart.spec.ts as
// window.__limitflashStorage. Built at test time by storage-harness-bundle.ts; never part of dist/.
import { makeCard } from '../../src/core/cards/cards';
import { buildAnswerRecord, type AnswerRecord } from '../../src/core/record/answer-record';
import { openProgressStore, type StoredValue } from '../../src/storage/progress-store';

export interface Saved {
  answers: AnswerRecord[];
  schedules: Record<string, StoredValue>;
  settings: StoredValue | undefined;
  persistent: boolean | null;
}

export interface StorageHarness {
  /** Adds 3 fixture records in order, a schedule and the settings; resolves to read() afterwards. */
  saveFixtures(): Promise<Saved>;
  /** Everything saveFixtures writes, plus the persist record. */
  read(): Promise<Saved>;
}

declare global {
  interface Window {
    __limitflashStorage?: StorageHarness;
  }
}

const AT = 1765000000000;
const store = openProgressStore(indexedDB);

const FIXTURES = [
  buildAnswerRecord({
    mode: 'basic',
    hand: 'AKs',
    cards: [makeCard(12, 3), makeCard(11, 3)],
    spot: null,
    answer: 'premium',
    answerMs: 900,
    answeredAt: AT,
    deckId: 'e2e-deck',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'basic',
    hand: '72o',
    cards: [makeCard(5, 0), makeCard(0, 1)],
    spot: null,
    answer: null,
    answerMs: 5000,
    answeredAt: AT + 1,
    deckId: 'e2e-deck',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'QQ',
    cards: [makeCard(10, 0), makeCard(10, 2)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: 'raise',
    answerMs: 1200,
    answeredAt: AT + 2,
    deckId: 'e2e-deck',
    lessonId: null,
  }),
];

async function read(): Promise<Saved> {
  return {
    answers: await store.readAnswers(),
    schedules: Object.fromEntries(await store.readEntries('schedules')),
    settings: await store.readSlot('settings'),
    persistent: await store.readPersistentStorage(),
  };
}

window.__limitflashStorage = {
  async saveFixtures() {
    for (const record of FIXTURES) await store.addAnswer(record);
    await store.putEntry('schedules', 'basic:AKs', { due: 1765000000000, step: 2 });
    await store.writeSlot('settings', { deckSize: 30, timer: '5s' });
    return read();
  },
  read,
};
