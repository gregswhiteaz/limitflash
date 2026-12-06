import { IDBFactory } from 'fake-indexeddb';
import { expect, it } from 'vitest';
import { makeCard, type Card } from '../core/cards/cards';
import { HAND_CLASSES, type HandClass } from '../core/chart/hand-class';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { TIERS } from '../core/tier/tier';
import { requestPersistenceOnce } from './persistent-storage';
import { openProgressStore } from './progress-store';

// TASK-2.5 (REQ-042.3, REQ-043.1): progress saved through the store reads back unchanged after the store is closed
// and opened again (a simulated restart).

const AT = 1_765_000_000_000;
const RANKS = 'AKQJT98765432';

/** Two valid cards forming `hand`; suits vary with `i`. */
function cardsOf(hand: HandClass, i: number): [Card, Card] {
  const high = 12 - RANKS.indexOf(hand.charAt(0));
  const low = 12 - RANKS.indexOf(hand.charAt(1));
  const suit = i % 4;
  const other = hand.endsWith('s') ? suit : (suit + 1) % 4;
  return [makeCard(high, suit), makeCard(low, other)];
}

/** Record `i` of the SPEC-01 fixture: basic and lesson modes alternate, every 50th record timed out. */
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

it('1,000 answer records read back identical and in answer order after the store is closed and opened again', async () => {
  const factory = new IDBFactory();
  const records = Array.from({ length: 1000 }, (_, i) => fixture(i));
  expect(new Set(records.map((record) => record.hand)).size).toBe(169);
  expect(records.filter((record) => record.timedOut)).toHaveLength(20);

  const store = openProgressStore(factory);
  for (const record of records) await store.addAnswer(record);
  store.close();

  const result = await openProgressStore(factory).readAnswers();
  expect(result).toHaveLength(1000);
  expect(result).toStrictEqual(records);
  result.forEach((record, i) => expect(record.answeredAt).toBe(AT + i));
});

it('settings, a lesson tick, a schedule, levels, the highest rank and an unfinished deck read back unchanged after reopening', async () => {
  const factory = new IDBFactory();
  const settings = { deckSize: 30, timer: '5s' };
  const tick = { tickedAt: 1765000000000 };
  const schedule = { due: 1765000100000, step: 3, lapses: 1 };
  const levels = [1, 2, 3];
  const unfinished = { deckId: 'deck-7', cards: ['AKs', '72o'], position: 1, retry: [] };

  const store = openProgressStore(factory);
  await store.writeSlot('settings', settings);
  await store.putEntry('lessonTicks', 'lesson-1', tick);
  await store.putEntry('schedules', 'advanced:UTG:unopened:AKo', schedule);
  await store.writeSlot('levels', levels);
  await store.writeSlot('highestRank', 'Regular');
  await store.writeSlot('unfinishedDeck', unfinished);
  store.close();

  const reopened = openProgressStore(factory);
  expect(await reopened.readSlot('settings')).toStrictEqual(settings);
  expect(await reopened.readEntries('lessonTicks')).toStrictEqual(new Map([['lesson-1', tick]]));
  expect(await reopened.readEntries('schedules')).toStrictEqual(
    new Map([['advanced:UTG:unopened:AKo', schedule]]),
  );
  expect(await reopened.readSlot('levels')).toStrictEqual(levels);
  expect(await reopened.readSlot('highestRank')).toBe('Regular');
  expect(await reopened.readSlot('unfinishedDeck')).toStrictEqual(unfinished);
});

it('10 records survive 3 launches and 5 more are added without removing or changing any', async () => {
  const factory = new IDBFactory();
  const first = Array.from({ length: 10 }, (_, i) => fixture(i));
  const more = Array.from({ length: 5 }, (_, i) => fixture(10 + i));

  const seed = openProgressStore(factory);
  for (const record of first) await seed.addAnswer(record);
  seed.close();

  for (let launch = 0; launch < 3; launch++) {
    const store = openProgressStore(factory);
    expect(await requestPersistenceOnce(store, async () => true)).toBe(true);
    expect(await store.readAnswers(), `launch ${String(launch + 1)}`).toStrictEqual(first);
    store.close();
  }

  const store = openProgressStore(factory);
  for (const record of more) await store.addAnswer(record);
  const all = await store.readAnswers();
  expect(all).toHaveLength(15);
  expect(all.slice(0, 10)).toStrictEqual(first);
  expect(all.slice(10)).toStrictEqual(more);
});
