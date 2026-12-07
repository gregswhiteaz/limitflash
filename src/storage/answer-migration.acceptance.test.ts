import { IDBFactory } from 'fake-indexeddb';
import { expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { HAND_CLASSES, type HandClass } from '../core/chart/hand-class';
import {
  ANSWER_RECORD_KEYS,
  buildAnswerRecord,
  isAnswerRecord,
  type AnswerRecord,
} from '../core/record/answer-record';
import { TIERS } from '../core/tier/tier';
import { loadProgress } from './app-storage';
import type { MigrationStep } from './migrations';
import { APP_SCHEMA, DB_NAME, openProgressStore } from './progress-store';

// TASK-7.5 SPEC-13 (Q-1): answer records gain `retry`; a version 1 store migrates to version 2 without loss.

const AT = 1_765_000_000_000;
const step0 = APP_SCHEMA.steps[0] as MigrationStep;

/** Record `i` as a version 1 store held it: 14 keys, schemaVersion 1, no `retry`. */
function v1Record(i: number): Record<string, unknown> {
  const hand = HAND_CLASSES[i % HAND_CLASSES.length] as HandClass;
  const high = 12 - 'AKQJT98765432'.indexOf(hand.charAt(0));
  const low = 12 - 'AKQJT98765432'.indexOf(hand.charAt(1));
  const { retry, ...rest } = buildAnswerRecord({
    mode: 'basic',
    hand,
    cards: [makeCard(high, 0), makeCard(low, hand.endsWith('s') ? 0 : 1)],
    spot: null,
    answer: TIERS[i % TIERS.length] ?? 'trash',
    answerMs: 500 + i,
    answeredAt: AT + i,
    deckId: `deck-${String(Math.floor(i / 20))}`,
    lessonId: null,
  });
  expect(retry).toBe(false);
  return { ...rest, schemaVersion: 1 };
}

/** Writes `values` to the answers store of a version 1 database (step 0 only), then closes it. */
async function seedV1(factory: IDBFactory, values: readonly unknown[]): Promise<void> {
  const store = openProgressStore(factory, DB_NAME, { version: 1, steps: [step0] });
  for (const value of values) await store.addAnswer(value as AnswerRecord);
  store.close();
}

/** The answers store's version, keys and values. */
function rawAnswers(
  factory: IDBFactory,
): Promise<{ version: number; keys: IDBValidKey[]; values: unknown[] }> {
  return new Promise((resolve, reject) => {
    const open = factory.open(DB_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const objects = db.transaction('answers', 'readonly').objectStore('answers');
      const keys = objects.getAllKeys();
      const values = objects.getAll();
      values.onsuccess = () => {
        resolve({ version: db.version, keys: keys.result, values: values.result });
        db.close();
      };
      values.onerror = () => reject(values.error);
    };
  });
}

it('a version 1 store opens at version 2 with every answer record flagged retry false and nothing lost', async () => {
  const factory = new IDBFactory();
  const old = Array.from({ length: 1000 }, (_, i) => v1Record(i));
  expect(Object.keys(old[0] as object)).toHaveLength(14);
  await seedV1(factory, old);
  const before = await rawAnswers(factory);
  expect(before.version).toBe(1);
  expect(before.values).toStrictEqual(old);

  const store = openProgressStore(factory);
  const state = await loadProgress(store);
  store.close();
  const expected = old.map((value) => ({ ...value, schemaVersion: 2, retry: false }));
  expect(state.kind).toBe('loaded');
  expect(state.kind === 'loaded' ? state.progress.answers : []).toStrictEqual(expected);
  for (const record of expected) expect(isAnswerRecord(record)).toBe(true);

  const after = await rawAnswers(factory);
  expect(after.version).toBe(2);
  expect(after.keys).toStrictEqual(before.keys);
  expect(after.values).toStrictEqual(expected);
  expect(Object.keys(after.values[0] as object)).toStrictEqual([...ANSWER_RECORD_KEYS]);
}, 30_000);

it('a value that is not a version 1 record is left as is and the load reports it unreadable', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const factory = new IDBFactory();
  const odd = [
    { ...v1Record(1), retry: 'yes' },
    { ...v1Record(2), schemaVersion: 3 },
    'junk',
    [1, 2],
  ];
  await seedV1(factory, [v1Record(0), ...odd]);

  const store = openProgressStore(factory);
  expect((await loadProgress(store)).kind).toBe('unreadable');
  store.close();
  const after = await rawAnswers(factory);
  expect(after.version).toBe(2);
  expect(after.values).toStrictEqual([{ ...v1Record(0), schemaVersion: 2, retry: false }, ...odd]);
  vi.restoreAllMocks();
});

it('a record with a non-boolean retry, 14 keys or version 1 fails isAnswerRecord', () => {
  const valid = { ...v1Record(0), schemaVersion: 2, retry: false };
  expect(isAnswerRecord(valid)).toBe(true);
  expect(isAnswerRecord({ ...valid, retry: true })).toBe(true);
  expect(isAnswerRecord({ ...valid, retry: 'yes' })).toBe(false);
  expect(isAnswerRecord(v1Record(0))).toBe(false);
  expect(isAnswerRecord({ ...v1Record(0), retry: false })).toBe(false);
  const fourteen: Record<string, unknown> = { ...valid };
  delete fourteen.retry;
  expect(Object.keys(fourteen)).toHaveLength(14);
  expect(isAnswerRecord(fourteen)).toBe(false);
});
