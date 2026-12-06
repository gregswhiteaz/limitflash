// REQ-043.1: the app's on-device store. Database `limitflash` version 1 (TASK-2.5 Q-1); migrations are TASK-2.6.

import type { AnswerRecord } from '../core/record/answer-record';
import {
  parsePersistentStorage,
  type PersistentStorageReader,
  type PersistentStorageWriter,
} from './persistent-storage';

export const DB_NAME = 'limitflash';
export const DB_VERSION = 1;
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
  /** Appends one record; resolves once its transaction has committed. */
  addAnswer(record: AnswerRecord): Promise<void>;
  /** Every stored answer record, in the order they were added. */
  readAnswers(): Promise<AnswerRecord[]>;
  /** Puts `value` under `key` in `store` (replacing any value there). */
  putEntry(store: KeyedStore, key: string, value: StoredValue): Promise<void>;
  /** Every entry of `store`, keys in ascending order. */
  readEntries(store: KeyedStore): Promise<Map<string, StoredValue>>;
  /** Replaces the single value in `slot`. */
  writeSlot(slot: ProgressSlot, value: StoredValue): Promise<void>;
  /** The value in `slot`, or undefined if none was written. */
  readSlot(slot: ProgressSlot): Promise<StoredValue | undefined>;
  /** Closes the connection; the next call opens a new one (A-9). */
  close(): void;
}

function requested<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Resolves when `transaction` completes; rejects with `request`'s error, else the transaction's. */
function completed(transaction: IDBTransaction, request: IDBRequest): Promise<void> {
  return new Promise((resolve, reject) => {
    const fail = () => reject(request.error ?? transaction.error);
    transaction.oncomplete = () => resolve();
    transaction.onerror = fail;
    transaction.onabort = fail;
  });
}

function openDatabase(factory: IDBFactory, name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, DB_VERSION);
    request.onupgradeneeded = (event) => {
      if (event.oldVersion !== 0) return;
      const db = request.result;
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
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function slotLocation(slot: ProgressSlot): [store: string, key: string] {
  return slot === 'settings' ? [SETTINGS_STORE, SETTINGS_KEY] : [PROGRESS_STORE, slot];
}

/** A store over `factory`'s database `name`; it opens on first use. Without a factory every call rejects. */
export function openProgressStore(
  factory: IDBFactory | undefined,
  name: string = DB_NAME,
): ProgressStore {
  let opening: Promise<IDBDatabase> | null = null;

  const db = (): Promise<IDBDatabase> => {
    if (factory === undefined) return Promise.reject(new Error('IndexedDB is unavailable'));
    if (opening === null) {
      const attempt = openDatabase(factory, name);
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
    addAnswer: (record) => write(ANSWERS_STORE, record, undefined, true),
    readAnswers: () =>
      read(ANSWERS_STORE, (answers) => answers.getAll() as IDBRequest<AnswerRecord[]>),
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
    close: () => {
      const closing = opening;
      opening = null;
      void closing?.then(
        (connection) => connection.close(),
        () => undefined,
      );
    },
  };
}

let shared: ProgressStore | undefined;

/** The page's one store over `globalThis.indexedDB` (which may be missing). */
export function sharedProgressStore(): ProgressStore {
  shared ??= openProgressStore(globalThis.indexedDB as IDBFactory | undefined);
  return shared;
}
