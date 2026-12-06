import { IDBFactory } from 'fake-indexeddb';
import { afterEach, expect, it, vi } from 'vitest';
import {
  browserPersist,
  parsePersistentStorage,
  requestPersistenceOnce,
  type PersistentStorageReader,
  type PersistentStorageWriter,
} from './persistent-storage';
import { DB_NAME, META_STORE, PERSISTENT_STORAGE_KEY, openProgressStore } from './progress-store';

// TASK-2.5 (REQ-043.2): persistent storage is requested once, on first launch, and the app works whatever the
// browser answers.

/** The raw persist record in `factory`'s database. */
function rawRecord(factory: IDBFactory): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const open = factory.open(DB_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const get = db
        .transaction(META_STORE, 'readonly')
        .objectStore(META_STORE)
        .get(PERSISTENT_STORAGE_KEY);
      get.onerror = () => reject(get.error);
      get.onsuccess = () => {
        db.close();
        resolve(get.result);
      };
    };
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

it('calls persist exactly once on the first launch and never on later launches, granted or refused', async () => {
  for (const answer of [true, false]) {
    const factory = new IDBFactory();
    const persist = vi.fn(async () => answer);

    const first = openProgressStore(factory);
    expect(await requestPersistenceOnce(first, persist)).toBe(answer);
    expect(persist).toHaveBeenCalledTimes(1);
    expect(await first.readPersistentStorage()).toBe(answer);
    first.close();

    for (let launch = 2; launch <= 3; launch++) {
      const store = openProgressStore(factory);
      expect(await requestPersistenceOnce(store, persist), `launch ${String(launch)}`).toBe(answer);
      store.close();
    }
    expect(persist).toHaveBeenCalledTimes(1);
    expect(await rawRecord(factory)).toStrictEqual({ granted: answer });
  }
});

it('a refused, rejected, throwing or missing persist resolves false and never rejects', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const persists: [string, (() => Promise<unknown>) | undefined][] = [
    ['refused', () => Promise.resolve(false)],
    ['rejected', () => Promise.reject(new DOMException('Injected', 'UnknownError'))],
    [
      'throwing',
      () => {
        throw new TypeError('Illegal invocation');
      },
    ],
    ['non-boolean', () => Promise.resolve('yes')],
    ['missing', undefined],
  ];
  for (const [label, persist] of persists) {
    const factory = new IDBFactory();
    await expect(requestPersistenceOnce(openProgressStore(factory), persist), label).resolves.toBe(
      false,
    );
    expect(await rawRecord(factory), label).toStrictEqual({ granted: false });
  }

  const unreadable: PersistentStorageReader & PersistentStorageWriter = {
    readPersistentStorage: () => Promise.reject(new Error('read failed')),
    writePersistentStorage: vi.fn(() => Promise.resolve()),
  };
  const notCalled = vi.fn(() => Promise.resolve(true));
  await expect(requestPersistenceOnce(unreadable, notCalled)).resolves.toBeNull();
  expect(notCalled).not.toHaveBeenCalled();
  expect(unreadable.writePersistentStorage).not.toHaveBeenCalled();

  const unwritable: PersistentStorageReader & PersistentStorageWriter = {
    readPersistentStorage: () => Promise.resolve(null),
    writePersistentStorage: () => Promise.reject(new Error('write failed')),
  };
  await expect(requestPersistenceOnce(unwritable, async () => true)).resolves.toBeNull();
  expect(error).toHaveBeenCalledTimes(2);

  const nav = (storage: unknown) => ({ storage }) as unknown as Pick<Navigator, 'storage'>;
  expect(browserPersist(nav(undefined))).toBeUndefined();
  expect(browserPersist(nav({}))).toBeUndefined();
  const answer = Promise.resolve(true);
  const storage = {
    persist(this: unknown) {
      if (this !== storage) throw new TypeError('Illegal invocation');
      return answer;
    },
  };
  const spy = vi.spyOn(storage, 'persist');
  const persist = browserPersist(nav(storage));
  expect(persist).toBeTypeOf('function');
  expect(persist?.()).toBe(answer);
  expect(spy).toHaveBeenCalledTimes(1);

  expect(parsePersistentStorage({ granted: true })).toBe(true);
  expect(parsePersistentStorage({ granted: false })).toBe(false);
  for (const invalid of [undefined, null, [], 'x', { granted: 'yes' }]) {
    expect(parsePersistentStorage(invalid), JSON.stringify(invalid)).toBeNull();
  }
});
