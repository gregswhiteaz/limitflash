import { expect, it } from 'vitest';
import {
  deckRecordsFrom,
  deckTotals,
  isDeckRecord,
  RECENT_DECKS,
  recentDeckChart,
  type DeckAnswer,
} from './deck-history';
import { startDeckRecord, type DeckRecord } from './deck-record';

const finished = (id: string, startedAt: number): DeckRecord => ({
  schemaVersion: 1,
  id,
  mode: 'advanced',
  size: 20,
  startedAt,
  endedAt: startedAt + 5,
  status: 'finished',
});

const correct = (deckId: string | null): DeckAnswer => ({
  deckId,
  grade: 'correct',
  mode: 'basic',
});

it('deck history edges', () => {
  const started = startDeckRecord('basic', 10, 1000, 7);
  const done: DeckRecord = { ...started, status: 'finished', endedAt: 2000 };
  expect(isDeckRecord(started)).toBe(true);
  expect(isDeckRecord(done)).toBe(true);
  const missing = Object.fromEntries(Object.entries(done).filter(([key]) => key !== 'status'));
  for (const bad of [
    missing,
    { ...done, extra: 1 },
    { ...done, schemaVersion: 2 },
    { ...done, mode: 'focus' },
    { ...done, status: 'done' },
    { ...done, startedAt: -1 },
    { ...done, id: '' },
    { ...done, size: 0 },
    { ...done, endedAt: 1.5 },
    'deck',
    [],
    null,
  ]) {
    expect(isDeckRecord(bad), JSON.stringify(bad)).toBe(false);
  }

  expect(deckRecordsFrom([done, null, started, { ...done, mode: 'focus' }])).toEqual([
    done,
    started,
  ]);

  // Equal startedAt: ordered by id.
  const tied = [finished('b', 5), finished('a', 5), finished('c', 4)];
  const answers = [correct('a'), correct('b'), correct('c')];
  expect(recentDeckChart(tied, answers).points.map((p) => p.deckId)).toEqual(['c', 'a', 'b']);

  // 31 decks; deck 10 (in the last 30) has no counted answers: it keeps slot 8 but plots nothing.
  const decks = Array.from({ length: 31 }, (_, i) => finished(`d${String(i)}`, i));
  const played = decks
    .filter((_, i) => i !== 10)
    .flatMap((d) => [correct(d.id), { ...correct(d.id), retry: true }]);
  played.push({ ...correct('d10'), retry: true }, { ...correct('d10'), mode: 'lesson' });
  const chart = recentDeckChart(decks, played);
  expect(chart.slots).toBe(30);
  expect(chart.points).toHaveLength(29);
  expect(chart.points.map((p) => p.slot)).not.toContain(9);
  expect(chart.points[8]).toMatchObject({ slot: 8, deckId: 'd9' });
  expect(chart.points[9]).toMatchObject({ slot: 10, deckId: 'd11' });
  expect(RECENT_DECKS).toBe(30);
  expect(recentDeckChart(decks, played, 2)).toMatchObject({ slots: 2 });

  // Answers without a deck, or of an unknown deck, count only in cardsAnswered.
  const stray = [correct(null), correct('unknown'), correct('a')];
  expect(recentDeckChart([finished('a', 1)], stray).points).toEqual([
    {
      slot: 0,
      deckId: 'a',
      accuracy: { answered: 1, correct: 1, acceptable: 0, wrong: 0, ratio: 1 },
    },
  ]);
  expect(deckTotals([finished('a', 1)], stray)).toEqual({ cardsAnswered: 3, decksFinished: 1 });

  // Inputs are not mutated.
  const before = structuredClone(tied);
  const answersBefore = structuredClone(answers);
  recentDeckChart(tied, answers);
  deckTotals(tied, answers);
  expect(tied).toEqual(before);
  expect(answers).toEqual(answersBefore);
});
