import { IDBFactory } from 'fake-indexeddb';
import { expect, it } from 'vitest';
import { startDeckRecord, type DeckRecord } from '../core/deck/deck-record';
import { createMemoryProgressStore } from './memory-store';
import { openProgressStore, type ProgressStore } from './progress-store';

const T = 1767225600000;
const a = startDeckRecord('basic', 20, T, 1);
const b = startDeckRecord('advanced', 20, T + 5, 2);
const aFinished: DeckRecord = { ...a, status: 'finished', endedAt: T + 60_000 };

async function roundTrip(store: ProgressStore): Promise<void> {
  expect(await store.readDecks()).toEqual([]);
  await store.putDeck(b);
  await store.putDeck(a);
  await store.putDeck(aFinished);
  expect(await store.readDecks()).toEqual([aFinished, b]);
}

it('putDeck stores deck records by id, replacing the same id, and readDecks returns them in id order', async () => {
  await roundTrip(createMemoryProgressStore());

  const factory = new IDBFactory();
  const store = openProgressStore(factory, 'lf-decks');
  await roundTrip(store);
  store.close();
  expect(await openProgressStore(factory, 'lf-decks').readDecks()).toEqual([aFinished, b]);
});

it('the memory store copies deck records and clearProgress empties them', async () => {
  const store = createMemoryProgressStore();
  const record = { ...a };
  await store.putDeck(record);
  (record as { status: string }).status = 'discarded';
  const [read] = await store.readDecks();
  expect(read).toEqual(a);
  (read as { status: string }).status = 'discarded';
  expect(await store.readDecks()).toEqual([a]);

  await store.clearProgress(true);
  expect(await store.readDecks()).toEqual([]);
});
