import { IDBFactory } from 'fake-indexeddb';
import { expect, it } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createMemoryProgressStore } from './memory-store';
import { openProgressStore, type ProgressStore } from './progress-store';
import { storeAnswer } from './store-answer';

// TASK-9.8 D-2: the answer record and the best rank go in one write, and the stored best never goes down.

const r: AnswerRecord = buildAnswerRecord({
  mode: 'basic',
  hand: 'AA',
  cards: [makeCard(12, 0), makeCard(12, 1)],
  spot: null,
  answer: 'premium',
  answerMs: 1000,
  answeredAt: 1765000000000,
  deckId: 'd',
  lessonId: null,
});

const stores: [string, () => ProgressStore][] = [
  ['IndexedDB', () => openProgressStore(new IDBFactory())],
  ['memory', () => createMemoryProgressStore()],
];

it('addAnswer writes the record and the best rank together and never lowers it', async () => {
  for (const [name, open] of stores) {
    // (a) An empty store.
    let store = open();
    await store.addAnswer(r, 'regular');
    expect(await store.readAnswers(), name).toEqual([r]);
    expect(await store.readSlot('highestRank'), name).toBe('regular');

    // (b) A higher stored best stays.
    store = open();
    await store.writeSlot('highestRank', 'solid');
    await store.addAnswer(r, 'apprentice');
    expect(await store.readSlot('highestRank'), name).toBe('solid');
    expect(await store.readAnswers(), name).toEqual([r]);

    // (c) An invalid stored best is replaced.
    store = open();
    await store.writeSlot('highestRank', 'Solid');
    await store.addAnswer(r, 'apprentice');
    expect(await store.readSlot('highestRank'), name).toBe('apprentice');

    // (d) An uncloneable record rejects and changes nothing.
    store = open();
    await store.addAnswer(r, 'apprentice');
    const bad = { ...r, hand: () => 'AA' } as unknown as AnswerRecord;
    await expect(store.addAnswer(bad, 'solid'), name).rejects.toThrow();
    expect(await store.readAnswers(), name).toEqual([r]);
    expect(await store.readSlot('highestRank'), name).toBe('apprentice');
    // The store still works afterwards.
    await store.addAnswer(r, 'regular');
    expect(await store.readAnswers(), name).toEqual([r, r]);
    expect(await store.readSlot('highestRank'), name).toBe('regular');

    // (e) No rank leaves the slot untouched.
    store = open();
    await store.addAnswer(r);
    expect(await store.readSlot('highestRank'), name).toBeUndefined();
    await store.writeSlot('highestRank', 'Solid');
    await store.addAnswer(r);
    expect(await store.readSlot('highestRank'), name).toBe('Solid');
    expect(await store.readAnswers(), name).toEqual([r, r]);

    // (f) storeAnswer passes the rank through.
    store = open();
    await storeAnswer(store, r, 'regular');
    expect(await store.readSlot('highestRank'), name).toBe('regular');
    expect(await store.readAnswers(), name).toEqual([r]);
  }
});
