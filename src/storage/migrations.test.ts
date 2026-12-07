import { IDBFactory } from 'fake-indexeddb';
import { expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { buildAnswerRecord } from '../core/record/answer-record';
import { checkSchema, type MigrationStep, type Schema } from './migrations';
import { APP_SCHEMA, DB_NAME, openProgressStore } from './progress-store';

const step0 = APP_SCHEMA.steps[0] as MigrationStep;
const pass = (from: number): MigrationStep => ({ from, run: (_, done) => done() });
/** The schema at version 1: the production schema is version 2 since TASK-7.5. */
const schema1: Schema = { version: 1, steps: [step0] };

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

/** `DB_NAME`'s version, sorted store names and every store's keys and values. */
function dump(factory: IDBFactory): Promise<{
  version: number;
  names: string[];
  stores: Record<string, { keys: IDBValidKey[]; values: unknown[] }>;
}> {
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

const record = buildAnswerRecord({
  mode: 'basic',
  hand: 'AKs',
  cards: [makeCard(12, 3), makeCard(11, 3)],
  spot: null,
  answer: 'premium',
  answerMs: 900,
  answeredAt: 1765000000000,
  deckId: 'deck-1',
  lessonId: null,
});

it('a failed request or an already-aborted transaction still rolls the upgrade back', async () => {
  const factory = new IDBFactory();
  const v1 = openProgressStore(factory, DB_NAME, schema1);
  await v1.addAnswer(record);
  v1.close();
  const before = await dump(factory);
  expect(before.stores.answers?.keys).toStrictEqual([1]);

  const duplicate: MigrationStep = {
    from: 1,
    run: ({ transaction }, done) => {
      transaction.objectStore('lessonTicks').put(1, 'lesson-9');
      transaction.objectStore('answers').add({}, 1).onsuccess = () => done();
    },
  };
  await expect(
    openProgressStore(factory, DB_NAME, { version: 2, steps: [step0, duplicate] }).readSlot(
      'levels',
    ),
  ).rejects.toBeInstanceOf(DOMException);
  const afterDuplicate = await dump(factory);
  expect(afterDuplicate).toStrictEqual(before);
  expect(afterDuplicate.stores.lessonTicks?.keys).toStrictEqual([]);

  const thrown = new Error('aborted, then threw');
  let broken = true;
  const aborting: MigrationStep = {
    from: 1,
    run: ({ transaction }, done) => {
      if (broken) {
        transaction.abort();
        throw thrown;
      }
      done();
    },
  };
  const store = openProgressStore(factory, DB_NAME, { version: 2, steps: [step0, aborting] });
  await expect(store.readSlot('levels')).rejects.toBe(thrown);
  expect(await dump(factory)).toStrictEqual(before);

  broken = false;
  expect(await store.readAnswers()).toStrictEqual([record]);
  store.close();
  expect((await dump(factory)).version).toBe(2);
});

it('schemas with missing, repeated or reordered steps are rejected', () => {
  const invalid: [number, number[]][] = [
    [2, [0, 2]],
    [3, [0, 1, 1]],
    [2, [1, 0]],
    [3, [0, 1]],
    [3, [0, 1, 2, 3]],
    [0, []],
    [1.5, [0]],
  ];
  for (const [version, froms] of invalid) {
    expect(() => checkSchema({ version, steps: froms.map(pass) })).toThrow(
      new RangeError('Invalid schema: steps'),
    );
  }
  expect(() => checkSchema(APP_SCHEMA)).not.toThrow();
  expect(() => checkSchema({ version: 3, steps: [step0, pass(1), pass(2)] })).not.toThrow();

  const factory = new IDBFactory();
  const open = vi.spyOn(factory, 'open');
  expect(() => openProgressStore(factory, 'bad', { version: 2, steps: [step0] })).toThrow(
    RangeError,
  );
  expect(open).not.toHaveBeenCalled();
});

it('each step runs once and an upgrade whose steps did not all finish rejects', async () => {
  let runs = 0;
  const twice: Schema = {
    version: 3,
    steps: [
      step0,
      {
        from: 1,
        run: (_, done) => {
          done();
          done();
        },
      },
      {
        from: 2,
        run: (_, done) => {
          runs += 1;
          done();
          done();
        },
      },
    ],
  };
  expect(
    await openProgressStore(new IDBFactory(), DB_NAME, twice).readSlot('levels'),
  ).toBeUndefined();
  expect(runs).toBe(1);

  let laterRan = false;
  const forgetful: Schema = {
    version: 3,
    steps: [
      step0,
      { from: 1, run: () => undefined },
      {
        from: 2,
        run: (_, done) => {
          laterRan = true;
          done();
        },
      },
    ],
  };
  await expect(
    openProgressStore(new IDBFactory(), DB_NAME, forgetful).readSlot('levels'),
  ).rejects.toThrow(new Error('Migration did not finish: step 1→2'));
  expect(laterRan).toBe(false);
});

it('an open connection closes on versionchange so a newer schema can upgrade', async () => {
  const factory = new IDBFactory();
  const a = openProgressStore(factory, DB_NAME, schema1);
  await a.writeSlot('levels', [1]);
  const close = vi.spyOn(a, 'close');

  const v2step: MigrationStep = {
    from: 1,
    run: ({ transaction }, done) => {
      transaction.objectStore('answers').createIndex('answeredAt', 'answeredAt');
      done();
    },
  };
  const b = openProgressStore(factory, DB_NAME, { version: 2, steps: [step0, v2step] });
  expect(await b.readSlot('levels')).toStrictEqual([1]);
  expect(close).not.toHaveBeenCalled();
  expect((await dump(factory)).version).toBe(2);

  const stale = a.readSlot('levels');
  await expect(stale).rejects.toBeInstanceOf(DOMException);
  await expect(stale).rejects.toMatchObject({ name: 'VersionError' });
  expect(() => a.close()).not.toThrow();
  b.close();
});
