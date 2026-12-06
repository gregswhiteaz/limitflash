// REQ-043.5: the in-memory ProgressStore used when IndexedDB is unavailable. Data lasts until the app closes.
// Values are copied on write and on read, as IndexedDB copies them (A-12).

import type { AnswerRecord } from '../core/record/answer-record';
import type { KeyedStore, ProgressSlot, ProgressStore, StoredValue } from './progress-store';

export function createMemoryProgressStore(): ProgressStore {
  const answers: AnswerRecord[] = [];
  const entries = new Map<KeyedStore, Map<string, StoredValue>>([
    ['schedules', new Map()],
    ['lessonTicks', new Map()],
  ]);
  const slots = new Map<ProgressSlot, StoredValue>();
  let persistent: boolean | null = null;

  const entriesOf = (store: KeyedStore) => entries.get(store) as Map<string, StoredValue>;

  return {
    addAnswer: async (record) => {
      answers.push(structuredClone(record));
    },
    readAnswers: async () => structuredClone(answers),
    putEntry: async (store, key, value) => {
      entriesOf(store).set(key, structuredClone(value));
    },
    readEntries: async (store) => {
      const sorted = [...entriesOf(store)].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
      return new Map(structuredClone(sorted));
    },
    writeSlot: async (slot, value) => {
      slots.set(slot, structuredClone(value));
    },
    readSlot: async (slot) => structuredClone(slots.get(slot)),
    readPersistentStorage: async () => persistent,
    writePersistentStorage: async (granted) => {
      persistent = granted;
    },
    ready: async () => undefined,
    clearProgress: async (keepSettings) => {
      answers.length = 0;
      for (const store of entries.values()) store.clear();
      for (const slot of [...slots.keys()]) {
        if (!keepSettings || slot !== 'settings') slots.delete(slot);
      }
    },
    close: () => undefined,
  };
}
