// REQ-043.5: the in-memory ProgressStore used when IndexedDB is unavailable. Data lasts until the app closes.
// Values are copied on write and on read, as IndexedDB copies them (A-12).

import type { DeckRecord } from '../core/deck/deck-record';
import { higherRank, parseRankId } from '../core/rank/rank';
import type { AnswerRecord } from '../core/record/answer-record';
import type { KeyedStore, ProgressSlot, ProgressStore, StoredValue } from './progress-store';

export function createMemoryProgressStore(): ProgressStore {
  const answers: AnswerRecord[] = [];
  const decks = new Map<string, DeckRecord>();
  const entries = new Map<KeyedStore, Map<string, StoredValue>>([
    ['schedules', new Map()],
    ['lessonTicks', new Map()],
  ]);
  const slots = new Map<ProgressSlot, StoredValue>();
  let persistent: boolean | null = null;

  const entriesOf = (store: KeyedStore) => entries.get(store) as Map<string, StoredValue>;

  return {
    addAnswer: async (record, highestRank) => {
      // Cloned first, so an uncloneable record changes nothing.
      const copy = structuredClone(record);
      answers.push(copy);
      if (highestRank !== undefined) {
        slots.set(
          'highestRank',
          higherRank(parseRankId(slots.get('highestRank')) ?? 'novice', highestRank),
        );
      }
    },
    readAnswers: async () => structuredClone(answers),
    putDeck: async (record) => {
      decks.set(record.id, structuredClone(record));
    },
    readDecks: async () => {
      const sorted = [...decks].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
      // Deck records are plain JSON data.
      return structuredClone(sorted.map(([, record]) => record)) as unknown as StoredValue[];
    },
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
      decks.clear();
      for (const store of entries.values()) store.clear();
      for (const slot of [...slots.keys()]) {
        if (!keepSettings || slot !== 'settings') slots.delete(slot);
      }
    },
    close: () => undefined,
    // No connection to close, so never superseded (TASK-7.17 A-2).
    superseded: () => false,
    onSuperseded: () => () => undefined,
  };
}
