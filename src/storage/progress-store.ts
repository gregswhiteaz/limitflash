// REQ-043.1: the app's on-device store. Database `limitflash`; its version is the schema version (REQ-043.3), which
// APP_SCHEMA's migration steps bring every store up to (TASK-2.6).

import type { DeckRecord } from '../core/deck/deck-record';
import { higherRank, parseRankId, type RankId } from '../core/rank/rank';
import type { AnswerRecord } from '../core/record/answer-record';
import { checkSchema, runMigrations, type Schema } from './migrations';
import {
  parsePersistentStorage,
  type PersistentStorageReader,
  type PersistentStorageWriter,
} from './persistent-storage';

export const DB_NAME = 'limitflash';
export const ANSWERS_STORE = 'answers'; // autoIncrement, out-of-line keys; value AnswerRecord.
export const DECKS_STORE = 'decks'; // keyPath 'id'; REQ-057 deck records (E07); created empty here.
export const SCHEDULES_STORE = 'schedules'; // Out-of-line string keys; value StoredValue.
export const LESSON_TICKS_STORE = 'lessonTicks'; // Out-of-line key = lesson id; value StoredValue.
export const PROGRESS_STORE = 'progress'; // Out-of-line keys 'levels' | 'highestRank' | 'unfinishedDeck'.
export const SETTINGS_STORE = 'settings'; // Out-of-line key SETTINGS_KEY.
export const META_STORE = 'meta'; // Out-of-line key PERSISTENT_STORAGE_KEY.
export const SETTINGS_KEY = 'settings';
export const PERSISTENT_STORAGE_KEY = 'persistentStorage'; // Value { granted: boolean }.

export type StoredValue =
  | null
  | boolean
  | number
  | string
  | readonly StoredValue[]
  | { readonly [key: string]: StoredValue };
export type KeyedStore = typeof SCHEDULES_STORE | typeof LESSON_TICKS_STORE;
export type ProgressSlot = 'settings' | 'levels' | 'highestRank' | 'unfinishedDeck';

export interface ProgressStore extends PersistentStorageReader, PersistentStorageWriter {
  /** Appends one record; resolves once its transaction has committed. With `highestRank` (TASK-9.8 D-2), the same
   *  transaction also raises the `highestRank` slot to the higher of it and the stored valid rank (never lowers it),
   *  so the record and the best are written together or not at all. */
  addAnswer(record: AnswerRecord, highestRank?: RankId): Promise<void>;
  /** Every stored answer record, in the order they were added. */
  readAnswers(): Promise<AnswerRecord[]>;
  /** Puts `record` in the decks store (replacing the record with its id); resolves once committed. */
  putDeck(record: DeckRecord): Promise<void>;
  /** Every stored deck record, in id order. Unvalidated (TASK-7.6 validates on read). */
  readDecks(): Promise<StoredValue[]>;
  /** Puts `value` under `key` in `store` (replacing any value there). */
  putEntry(store: KeyedStore, key: string, value: StoredValue): Promise<void>;
  /** Every entry of `store`, keys in ascending order. */
  readEntries(store: KeyedStore): Promise<Map<string, StoredValue>>;
  /** Replaces the single value in `slot`. */
  writeSlot(slot: ProgressSlot, value: StoredValue): Promise<void>;
  /** The value in `slot`, or undefined if none was written. */
  readSlot(slot: ProgressSlot): Promise<StoredValue | undefined>;
  /** Resolves once the database is open; rejects with the open error when it cannot open (TASK-2.7 A-10). */
  ready(): Promise<void>;
  /** Clears every progress store in one transaction, and the settings too unless `keepSettings`. Never clears the
   *  meta store (TASK-2.7 A-6). */
  clearProgress(keepSettings: boolean): Promise<void>;
  /** Closes the connection; the next call opens a new one (A-9). */
  close(): void;
  /** True once a newer version's upgrade closed this store's connection; it stays true (TASK-7.17 A-1). */
  superseded(): boolean;
  /** Calls `listener` once, when the store first becomes superseded. Returns an unsubscribe. */
  onSuperseded(listener: () => void): () => void;
}

/** The stores clearProgress always clears. */
export const PROGRESS_STORES = [
  ANSWERS_STORE,
  DECKS_STORE,
  SCHEDULES_STORE,
  LESSON_TICKS_STORE,
  PROGRESS_STORE,
] as const;

function requested<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Resolves when `transaction` completes; rejects with `request`'s error, else the transaction's. */
function completed(transaction: IDBTransaction, request?: IDBRequest): Promise<void> {
  return new Promise((resolve, reject) => {
    const fail = () => reject(request?.error ?? transaction.error);
    transaction.oncomplete = () => resolve();
    transaction.onerror = fail;
    transaction.onabort = fail;
  });
}

/** The app's schema. A new version appends one step; earlier steps never change. */
export const APP_SCHEMA: Schema = {
  version: 2,
  steps: [
    {
      from: 0,
      run: ({ db }, done) => {
        db.createObjectStore(ANSWERS_STORE, { autoIncrement: true });
        db.createObjectStore(DECKS_STORE, { keyPath: 'id' });
        for (const store of [
          SCHEDULES_STORE,
          LESSON_TICKS_STORE,
          PROGRESS_STORE,
          SETTINGS_STORE,
          META_STORE,
        ]) {
          db.createObjectStore(store);
        }
        done();
      },
    },
    {
      // TASK-7.5: answer records gain `retry` (record schemaVersion 2). Anything that is not a v1 record is left as
      // is, so loading still reports it unreadable (A-9).
      from: 1,
      run: ({ transaction }, done) => {
        const request = transaction.objectStore(ANSWERS_STORE).openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor === null) {
            done();
            return;
          }
          const value: unknown = cursor.value;
          if (
            typeof value === 'object' &&
            value !== null &&
            !Array.isArray(value) &&
            (value as { schemaVersion?: unknown }).schemaVersion === 1 &&
            !Object.hasOwn(value, 'retry')
          ) {
            cursor.update({ ...value, schemaVersion: 2, retry: false });
          }
          cursor.continue();
        };
      },
    },
  ],
};
export const DB_VERSION = APP_SCHEMA.version;

/** Opens `name` at `schema.version`, running every due step in the one upgrade transaction. The connection closes
 *  itself and calls `onVersionChange` when a newer version wants to upgrade (A-4). */
function openDatabase(
  factory: IDBFactory,
  name: string,
  schema: Schema,
  onVersionChange: () => void,
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, schema.version);
    let failure: { error: unknown } | undefined;
    let unfinished: (() => number) | undefined;
    let finished = false;
    request.onupgradeneeded = (event) => {
      const transaction = request.transaction as IDBTransaction;
      const fail = (error: unknown): void => {
        if (failure !== undefined) return;
        failure = { error };
        try {
          transaction.abort();
        } catch (abortError) {
          // The transaction has already finished (aborted or committed).
          if (!(abortError instanceof DOMException && abortError.name === 'InvalidStateError')) {
            throw abortError;
          }
        }
      };
      unfinished = runMigrations(
        { db: request.result, transaction },
        schema,
        event.oldVersion,
        fail,
        () => {
          finished = true;
        },
      );
    };
    request.onsuccess = () => {
      const db = request.result;
      if (unfinished !== undefined && !finished) {
        db.close();
        const step = unfinished();
        reject(new Error(`Migration did not finish: step ${String(step)}→${String(step + 1)}`));
        return;
      }
      db.onversionchange = () => {
        db.close();
        onVersionChange();
      };
      resolve(db);
    };
    request.onerror = () => reject(failure !== undefined ? failure.error : request.error);
  });
}

function slotLocation(slot: ProgressSlot): [store: string, key: string] {
  return slot === 'settings' ? [SETTINGS_STORE, SETTINGS_KEY] : [PROGRESS_STORE, slot];
}

/** A store over `factory`'s database `name` at `schema`; it opens on first use. Without a factory every call
 *  rejects. Throws RangeError at once if `schema` is malformed (checkSchema). */
export function openProgressStore(
  factory: IDBFactory | undefined,
  name: string = DB_NAME,
  schema: Schema = APP_SCHEMA,
): ProgressStore {
  checkSchema(schema);
  let opening: Promise<IDBDatabase> | null = null;
  let superseded = false;
  const supersededListeners = new Set<() => void>();

  const db = (): Promise<IDBDatabase> => {
    if (factory === undefined) return Promise.reject(new Error('IndexedDB is unavailable'));
    if (opening === null) {
      const attempt: Promise<IDBDatabase> = openDatabase(factory, name, schema, () => {
        if (opening === attempt) opening = null;
        if (superseded) return;
        superseded = true;
        const listeners = [...supersededListeners];
        supersededListeners.clear();
        for (const listener of listeners) listener();
      });
      opening = attempt;
      attempt.catch(() => {
        if (opening === attempt) opening = null;
      });
    }
    return opening;
  };

  const write = async (store: string, value: unknown, key?: string, add = false): Promise<void> => {
    const transaction = (await db()).transaction(store, 'readwrite', { durability: 'strict' });
    const objects = transaction.objectStore(store);
    await completed(transaction, add ? objects.add(value, key) : objects.put(value, key));
  };

  const read = async <T>(store: string, query: (objects: IDBObjectStore) => IDBRequest<T>) =>
    requested(query((await db()).transaction(store, 'readonly').objectStore(store)));

  return {
    addAnswer: async (record, highestRank) => {
      if (highestRank === undefined) return write(ANSWERS_STORE, record, undefined, true);
      const transaction = (await db()).transaction([ANSWERS_STORE, PROGRESS_STORE], 'readwrite', {
        durability: 'strict',
      });
      let added: IDBRequest;
      try {
        added = transaction.objectStore(ANSWERS_STORE).add(record);
      } catch (error) {
        // E.g. a DataCloneError: nothing is written.
        transaction.abort();
        throw error;
      }
      const progress = transaction.objectStore(PROGRESS_STORE);
      const stored = progress.get('highestRank');
      stored.onsuccess = () => {
        const best = higherRank(parseRankId(stored.result) ?? 'novice', highestRank);
        progress.put(best, 'highestRank');
      };
      await completed(transaction, added);
    },
    readAnswers: () =>
      read(ANSWERS_STORE, (answers) => answers.getAll() as IDBRequest<AnswerRecord[]>),
    putDeck: (record) => write(DECKS_STORE, record),
    readDecks: () => read(DECKS_STORE, (decks) => decks.getAll() as IDBRequest<StoredValue[]>),
    putEntry: (store, key, value) => write(store, value, key),
    readEntries: async (store) => {
      const objects = (await db()).transaction(store, 'readonly').objectStore(store);
      const [keys, values] = await Promise.all([
        requested(objects.getAllKeys()),
        requested(objects.getAll() as IDBRequest<StoredValue[]>),
      ]);
      return new Map(keys.map((key, i) => [key as string, values[i] as StoredValue]));
    },
    writeSlot: (slot, value) => {
      const [store, key] = slotLocation(slot);
      return write(store, value, key);
    },
    readSlot: (slot) => {
      const [store, key] = slotLocation(slot);
      return read(store, (objects) => objects.get(key) as IDBRequest<StoredValue | undefined>);
    },
    readPersistentStorage: async () =>
      parsePersistentStorage(await read(META_STORE, (meta) => meta.get(PERSISTENT_STORAGE_KEY))),
    writePersistentStorage: (granted) => write(META_STORE, { granted }, PERSISTENT_STORAGE_KEY),
    ready: async () => {
      await db();
    },
    clearProgress: async (keepSettings) => {
      const stores = keepSettings ? [...PROGRESS_STORES] : [...PROGRESS_STORES, SETTINGS_STORE];
      const transaction = (await db()).transaction(stores, 'readwrite', { durability: 'strict' });
      for (const store of stores) transaction.objectStore(store).clear();
      await completed(transaction);
    },
    close: () => {
      const closing = opening;
      opening = null;
      void closing?.then(
        (connection) => connection.close(),
        () => undefined,
      );
    },
    superseded: () => superseded,
    onSuperseded: (listener) => {
      // A wrapper, so the same function subscribed twice is called twice and unsubscribes separately.
      const once = () => listener();
      if (!superseded) supersededListeners.add(once);
      return () => {
        supersededListeners.delete(once);
      };
    },
  };
}

let shared: ProgressStore | undefined;

/** The page's one store over `globalThis.indexedDB` (which may be missing). */
export function sharedProgressStore(): ProgressStore {
  shared ??= openProgressStore(globalThis.indexedDB as IDBFactory | undefined);
  return shared;
}
