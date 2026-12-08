// TASK-2.7 (REQ-043.4, REQ-043.5, REQ-043.7): the launch load, the switch to the in-memory store when IndexedDB
// cannot be opened, Retry and the confirmed Reset.

import { isAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { DEFAULT_SETTINGS, parseSettings, type Settings } from '../core/settings/settings';
import { createMemoryProgressStore } from './memory-store';
import { sharedProgressStore, type ProgressStore, type StoredValue } from './progress-store';

export interface LoadedProgress {
  readonly answers: readonly AnswerRecord[];
  readonly schedules: ReadonlyMap<string, StoredValue>;
  readonly lessonTicks: ReadonlyMap<string, StoredValue>;
  readonly levels: StoredValue | undefined;
  readonly highestRank: StoredValue | undefined;
  readonly unfinishedDeck: StoredValue | undefined;
  /** The stored deck records, unvalidated (TASK-7.6 A-2). */
  readonly decks: readonly StoredValue[];
  readonly settings: Settings;
}

export type StorageState =
  | { readonly kind: 'loaded'; readonly progress: LoadedProgress }
  | { readonly kind: 'unreadable'; readonly settingsReadable: boolean }
  // progress is the in-memory store's load.
  | { readonly kind: 'unavailable'; readonly progress: LoadedProgress };

const LOAD_FAILED = 'Progress could not be loaded';

const EMPTY_PROGRESS: LoadedProgress = {
  answers: [],
  schedules: new Map(),
  lessonTicks: new Map(),
  levels: undefined,
  highestRank: undefined,
  unfinishedDeck: undefined,
  decks: [],
  settings: DEFAULT_SETTINGS,
};

/** Reads and validates everything stored in `store`. 'unavailable' (with empty progress) when it cannot open; the
 *  caller then loads the in-memory store. Never rejects. */
export async function loadProgress(store: ProgressStore): Promise<StorageState> {
  try {
    try {
      await store.ready();
    } catch (error) {
      console.error(LOAD_FAILED, error);
      return { kind: 'unavailable', progress: EMPTY_PROGRESS };
    }
    const [
      answers,
      schedules,
      lessonTicks,
      levels,
      highestRank,
      unfinishedDeck,
      decks,
      rawSettings,
    ] = await Promise.allSettled([
      store.readAnswers(),
      store.readEntries('schedules'),
      store.readEntries('lessonTicks'),
      store.readSlot('levels'),
      store.readSlot('highestRank'),
      store.readSlot('unfinishedDeck'),
      store.readDecks(),
      store.readSlot('settings'),
    ]);
    for (const read of [
      answers,
      schedules,
      lessonTicks,
      levels,
      highestRank,
      unfinishedDeck,
      decks,
    ]) {
      if (read.status === 'rejected') console.error(LOAD_FAILED, read.reason);
    }
    const validAnswers =
      answers.status === 'fulfilled' && answers.value.every((record) => isAnswerRecord(record));
    if (answers.status === 'fulfilled' && !validAnswers) {
      console.error(LOAD_FAILED, new Error('A stored answer record is invalid'));
    }
    const settings = rawSettings.status === 'fulfilled' ? parseSettings(rawSettings.value) : null;

    if (
      !validAnswers ||
      schedules.status === 'rejected' ||
      lessonTicks.status === 'rejected' ||
      levels.status === 'rejected' ||
      highestRank.status === 'rejected' ||
      unfinishedDeck.status === 'rejected' ||
      decks.status === 'rejected'
    ) {
      return { kind: 'unreadable', settingsReadable: settings !== null };
    }
    if (settings === null) {
      // A-3: unreadable settings alone fall back to the defaults; nothing is shown, deleted or rewritten.
      const reason = rawSettings.status === 'rejected' ? [rawSettings.reason] : [];
      console.error('Settings could not be read; using defaults', ...reason);
    }
    return {
      kind: 'loaded',
      progress: {
        answers: answers.value,
        schedules: schedules.value,
        lessonTicks: lessonTicks.value,
        levels: levels.value,
        highestRank: highestRank.value,
        unfinishedDeck: unfinishedDeck.value,
        decks: decks.value,
        settings: settings ?? DEFAULT_SETTINGS,
      },
    };
  } catch (error) {
    console.error(LOAD_FAILED, error);
    return { kind: 'unreadable', settingsReadable: false };
  }
}

export interface AppStorage {
  /** The store drills use: the IndexedDB store, or the in-memory store after 'unavailable'. */
  current(): ProgressStore;
  /** Closes the IndexedDB connection (so the next call reopens) and loads; never rejects. */
  load(): Promise<StorageState>;
  /** Clears progress (keeping settings iff the last load found them readable), then loads. Throws
   *  Error('Reset needs an unreadable load first') unless the last load was 'unreadable' (D-3). Never rejects
   *  otherwise: a failed clear switches to the in-memory store and resolves 'unavailable' (A-7). */
  confirmReset(): Promise<StorageState>;
  /** TASK-9.12: clears every progress store of current() in one transaction, keeping the settings, then loads. Rejects
   *  (deleting nothing, staying on the same store) when the clear fails (D-5). Resolves null without loading when
   *  the store was superseded meanwhile (TASK-7.17). */
  resetProgress(): Promise<StorageState | null>;
}

export function createAppStorage(
  primary: ProgressStore,
  makeFallback: () => ProgressStore = createMemoryProgressStore,
): AppStorage {
  let fallback: ProgressStore | undefined;
  let last: StorageState | undefined;

  const loadFallback = async (): Promise<StorageState> => {
    fallback ??= makeFallback();
    const state = await loadProgress(fallback);
    // The in-memory store never fails; its load is the session's progress.
    return {
      kind: 'unavailable',
      progress: state.kind === 'unreadable' ? EMPTY_PROGRESS : state.progress,
    };
  };

  const load = async (): Promise<StorageState> => {
    if (fallback === undefined) {
      primary.close();
      last = await loadProgress(primary);
      if (last.kind !== 'unavailable') return last;
    }
    last = await loadFallback();
    return last;
  };

  return {
    current: () => fallback ?? primary,
    load,
    confirmReset: async () => {
      if (last?.kind !== 'unreadable') throw new Error('Reset needs an unreadable load first');
      try {
        await primary.clearProgress(last.settingsReadable);
      } catch (error) {
        console.error('Progress could not be reset', error);
        last = await loadFallback();
        return last;
      }
      return load();
    },
    resetProgress: async () => {
      const store = fallback ?? primary;
      try {
        await store.clearProgress(true);
      } catch (error) {
        console.error('Progress could not be reset', error);
        throw error;
      }
      if (store.superseded()) return null;
      return load();
    },
  };
}

let shared: AppStorage | undefined;

/** The page's one AppStorage over sharedProgressStore(). */
export function appStorage(): AppStorage {
  shared ??= createAppStorage(sharedProgressStore());
  return shared;
}
