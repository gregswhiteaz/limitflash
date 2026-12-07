import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, expect, it } from 'vitest';
import { makeCard, type Card } from '../core/cards/cards';
import { HAND_CLASSES, type HandClass } from '../core/chart/hand-class';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { TIERS } from '../core/tier/tier';
import type { MigrationStep, Schema } from './migrations';
import { APP_SCHEMA, DB_NAME, DB_VERSION, openProgressStore } from './progress-store';

// TASK-2.6 (REQ-043.3): stored data carries a schema version, and an app with a newer schema migrates it without
// losing records. Versions 2 and 3 are test-only fixtures; the production schema is now version 2 (TASK-7.5).

const AT = 1_765_000_000_000;
const RANKS = 'AKQJT98765432';
const SEVEN_STORES = [
  'answers',
  'decks',
  'lessonTicks',
  'meta',
  'progress',
  'schedules',
  'settings',
];

/** Two valid cards forming `hand`; suits vary with `i`. */
function cardsOf(hand: HandClass, i: number): [Card, Card] {
  const high = 12 - RANKS.indexOf(hand.charAt(0));
  const low = 12 - RANKS.indexOf(hand.charAt(1));
  const suit = i % 4;
  const other = hand.endsWith('s') ? suit : (suit + 1) % 4;
  return [makeCard(high, suit), makeCard(low, other)];
}

/** Record `i` of the TASK-2.5 fixture: basic and lesson modes alternate, every 50th record timed out. */
function fixture(i: number): AnswerRecord {
  const hand = HAND_CLASSES[i % HAND_CLASSES.length] as HandClass;
  const basic = i % 2 === 0;
  return buildAnswerRecord({
    mode: basic ? 'basic' : 'lesson',
    hand,
    cards: cardsOf(hand, i),
    spot: null,
    answer: i % 50 === 0 ? null : (TIERS[i % TIERS.length] ?? 'trash'),
    answerMs: 500 + i,
    answeredAt: AT + i,
    deckId: basic ? `deck-${String(Math.floor(i / 20))}` : null,
    lessonId: basic ? null : 'lesson-1',
  });
}

const RECORDS = Array.from({ length: 1000 }, (_, i) => fixture(i));
const TICKS = new Map([
  ['lesson-1', { tickedAt: 1765000000000 }],
  ['lesson-2', { tickedAt: 1765000001000 }],
  ['lesson-3', { tickedAt: 1765000002000 }],
]);
const SETTINGS = { deckSize: 30, timer: '5s' };

/** Writes the v1 fixture through the production store at version 1 (step 0 only), then closes it. */
async function seedV1(factory: IDBFactory): Promise<void> {
  const store = openProgressStore(factory, DB_NAME, { version: 1, steps: [step0] });
  for (const record of RECORDS) await store.addAnswer(record);
  for (const [lesson, tick] of TICKS) await store.putEntry('lessonTicks', lesson, tick);
  await store.writeSlot('settings', SETTINGS);
  await store.putEntry('schedules', 'advanced:UTG:unopened:AKo', {
    due: 1765000100000,
    step: 3,
    lapses: 1,
  });
  await store.writeSlot('levels', [1, 2, 3]);
  await store.writeSlot('highestRank', 'Regular');
  await store.writePersistentStorage(true);
  store.close();
}

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

interface Dump {
  version: number;
  names: string[];
  stores: Record<string, { keys: IDBValidKey[]; values: unknown[] }>;
}

/** The database `DB_NAME` at its current version: version, sorted store names and every store's keys and values. */
function dump(factory: IDBFactory): Promise<Dump> {
  return new Promise((resolve, reject) => {
    const open = factory.open(DB_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const names = [...db.objectStoreNames].sort();
      const transaction = db.transaction(names, 'readonly');
      Promise.all(
        names.map(async (name) => {
          const objects = transaction.objectStore(name);
          const [keys, values] = await Promise.all([
            request(objects.getAllKeys()),
            request(objects.getAll()),
          ]);
          return [name, { keys, values }] as const;
        }),
      )
        .then((stores) =>
          resolve({ version: db.version, names, stores: Object.fromEntries(stores) }),
        )
        .catch(reject)
        .finally(() => db.close());
    };
  });
}

const log: string[] = [];
beforeEach(() => {
  log.length = 0;
});

const step0 = APP_SCHEMA.steps[0] as MigrationStep;

const v2step: MigrationStep = {
  from: 1,
  run: ({ transaction }, done) => {
    transaction.objectStore('answers').createIndex('answeredAt', 'answeredAt');
    log.push('1→2');
    done();
  },
};

const v3step: MigrationStep = {
  from: 2,
  run: ({ transaction }, done) => {
    const answers = transaction.objectStore('answers');
    if (!answers.indexNames.contains('answeredAt')) throw new Error('v2 index missing');
    log.push('2→3');
    const cursor = answers.openCursor();
    cursor.onsuccess = () => {
      const current = cursor.result;
      if (current === null) {
        done();
        return;
      }
      current.update(current.value);
      current.continue();
    };
  },
};

const schema2: Schema = { version: 2, steps: [step0, v2step] };
const schema3: Schema = { version: 3, steps: [step0, v2step, v3step] };

it('a new store carries the current schema version number', async () => {
  const factory = new IDBFactory();
  expect(await openProgressStore(factory).readSlot('levels')).toBeUndefined();
  const created = await dump(factory);
  expect(created.version).toBe(2);
  expect(created.version).toBe(DB_VERSION);
  expect(created.version).toBe(APP_SCHEMA.version);

  const newer = new IDBFactory();
  expect(await openProgressStore(newer, DB_NAME, schema3).readSlot('levels')).toBeUndefined();
  const migrated = await dump(newer);
  expect(migrated.version).toBe(3);
  expect(log).toStrictEqual(['1→2', '2→3']);
  expect(migrated.names).toStrictEqual(SEVEN_STORES);
});

it('a version 1 store with 1,000 answer records, lesson ticks and settings opens at version 2 with every value unchanged', async () => {
  const factory = new IDBFactory();
  await seedV1(factory);
  const before = await dump(factory);
  expect(before.version).toBe(1);
  expect(before.stores.answers?.values).toHaveLength(1000);

  const store = openProgressStore(factory, DB_NAME, schema2);
  expect(await store.readAnswers()).toStrictEqual(RECORDS);
  expect(await store.readEntries('lessonTicks')).toStrictEqual(TICKS);
  expect(await store.readSlot('settings')).toStrictEqual(SETTINGS);
  store.close();

  expect(await dump(factory)).toStrictEqual({ ...before, version: 2 });
  expect(log).toStrictEqual(['1→2']);
}, 30_000);

it('a store two versions behind runs each migration step once, in order, and loses no record', async () => {
  const factory = new IDBFactory();
  await seedV1(factory);
  const before = await dump(factory);

  const store = openProgressStore(factory, DB_NAME, schema3);
  expect(await store.readAnswers()).toStrictEqual(RECORDS);
  store.close();
  expect(log).toStrictEqual(['1→2', '2→3']);
  const after = await dump(factory);
  expect(after).toStrictEqual({ ...before, version: 3 });
  expect(after.stores.answers?.values).toHaveLength(1000);

  const again = openProgressStore(factory, DB_NAME, schema3);
  expect(await again.readAnswers()).toHaveLength(1000);
  again.close();
  expect(log).toStrictEqual(['1→2', '2→3']);
}, 30_000);

it('a migration step that throws part-way leaves the store at its old version with all its data unchanged', async () => {
  const factory = new IDBFactory();
  await seedV1(factory);
  const before = await dump(factory);
  const failure = new Error('step 1→2 failed');

  const synchronous: MigrationStep = {
    from: 1,
    run: ({ db, transaction }) => {
      transaction.objectStore('answers').createIndex('answeredAt', 'answeredAt');
      transaction.objectStore('settings').delete('settings');
      transaction.objectStore('lessonTicks').put(0, 'lesson-1');
      db.createObjectStore('extra');
      throw failure;
    },
  };
  let deleted = 0;
  const asynchronous: MigrationStep = {
    from: 1,
    run: ({ transaction }) => {
      transaction.objectStore('settings').delete('settings');
      const cursor = transaction.objectStore('answers').openCursor();
      cursor.onsuccess = () => {
        const current = cursor.result;
        if (current === null) return;
        if (deleted === 499) throw failure;
        current.delete();
        deleted += 1;
        current.continue();
      };
    },
  };

  const syncStore = openProgressStore(factory, DB_NAME, {
    version: 2,
    steps: [step0, synchronous],
  });
  await expect(syncStore.readAnswers()).rejects.toBe(failure);
  expect(await dump(factory)).toStrictEqual(before);

  const asyncStore = openProgressStore(factory, DB_NAME, {
    version: 2,
    steps: [step0, asynchronous],
  });
  await expect(asyncStore.readAnswers()).rejects.toMatchObject({ name: 'AbortError' });
  expect(deleted).toBe(499);
  const after = await dump(factory);
  expect(after).toStrictEqual(before);
  expect(after.version).toBe(1);
  expect(after.names).toStrictEqual(SEVEN_STORES);

  expect(await openProgressStore(factory).readAnswers()).toStrictEqual(RECORDS);
}, 30_000);
