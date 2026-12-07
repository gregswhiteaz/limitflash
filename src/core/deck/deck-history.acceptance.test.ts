import { expect, it } from 'vitest';
import { formatPercent } from '../accuracy/accuracy';
import type { GradeLevel } from '../grade/grade';
import { buildAnswerRecord } from '../record/answer-record';
import { makeCard } from '../cards/cards';
import { tierOf } from '../tier/tier';
import { deckTotals, recentDeckChart, type DeckAnswer, type DeckPoint } from './deck-history';
import type { DeckRecord, DeckStatus } from './deck-record';
import { summarizeDeck } from './deck-summary';

// TASK-9.5 AC#1–AC#6 (REQ-030.4, REQ-030.5, REQ-023.7, REQ-014.3): deck history over stored records.

const deck = (id: string, startedAt: number, status: DeckStatus = 'finished'): DeckRecord => ({
  schemaVersion: 1,
  id,
  mode: 'basic',
  size: 10,
  startedAt,
  endedAt: status === 'in-progress' ? null : startedAt + 1,
  status,
});

const answer = (
  deckId: string | null,
  grade: GradeLevel,
  extra: Partial<DeckAnswer> = {},
): DeckAnswer => ({ deckId, grade, mode: 'basic', ...extra });

/** `correct` Correct then `wrong` Wrong answers of `deckId`. */
const scored = (deckId: string, correct: number, wrong: number): DeckAnswer[] => [
  ...Array.from({ length: correct }, () => answer(deckId, 'correct')),
  ...Array.from({ length: wrong }, () => answer(deckId, 'wrong')),
];

const pct = (point: DeckPoint | undefined): string =>
  point === undefined ? 'no point' : formatPercent(point.accuracy);

const percents = (decks: DeckRecord[], answers: DeckAnswer[]) =>
  recentDeckChart(decks, answers).points.map(pct);

it('the chart holds the 30 most recently started finished decks, oldest first', () => {
  // Deck i (1..35) starts at 100·i and scores i/40, so every deck has a distinct accuracy.
  const ordered = Array.from({ length: 35 }, (_, k) => deck(`d${String(k + 1)}`, 100 * (k + 1)));
  const shuffled = ordered.map((_, k) => ordered[(k * 8) % 35] as DeckRecord);
  expect(new Set(shuffled).size).toBe(35);
  const answers = ordered.flatMap((d, k) => scored(d.id, k + 1, 40 - (k + 1))).reverse();

  const chart = recentDeckChart(shuffled, answers);
  expect(chart.slots).toBe(30);
  expect(chart.points).toHaveLength(30);
  expect(chart.points.map((p) => p.deckId)).toEqual(ordered.slice(5).map((d) => d.id));
  expect(chart.points.map((p) => p.slot)).toEqual(Array.from({ length: 30 }, (_, i) => i));
  expect(pct(chart.points[0])).toBe('15.0%');
  expect(pct(chart.points[29])).toBe('87.5%');
});

it('three finished decks give three points in start order', () => {
  const decks = [deck('c', 3), deck('a', 1), deck('b', 2)];
  const answers = [...scored('c', 10, 0), ...scored('a', 8, 2), ...scored('b', 9, 1)];
  expect(percents(decks, answers)).toEqual(['80.0%', '90.0%', '100.0%']);
});

it("a retry answer does not change the deck's point", () => {
  // AA is Premium; Trash is Wrong.
  const record = (i: number, grade: 'correct' | 'wrong', retry = false) => {
    const built = buildAnswerRecord({
      mode: 'basic',
      hand: 'AA',
      cards: [makeCard(12, 0), makeCard(12, 1)],
      spot: null,
      answer: grade === 'correct' ? tierOf('AA') : 'trash',
      answerMs: 1000,
      answeredAt: i,
      deckId: 'd1',
      lessonId: null,
      retry,
    });
    expect(built.grade).toBe(grade);
    return built;
  };
  const records = [
    ...Array.from({ length: 9 }, (_, i) => record(i, 'correct')),
    record(9, 'wrong'),
    record(10, 'wrong', true),
  ];

  const [point] = recentDeckChart([deck('d1', 1)], records).points;
  expect(pct(point)).toBe('90.0%');
  expect(pct(point)).toBe(formatPercent(summarizeDeck(records).accuracy));
});

it('discarded and in-progress decks neither plot nor count', () => {
  const decks = [
    deck('f1', 1),
    deck('x', 2, 'discarded'),
    deck('f2', 3),
    deck('p', 4, 'in-progress'),
  ];
  const answers = decks.flatMap((d) => scored(d.id, 3, 1));
  const chart = recentDeckChart(decks, answers);
  expect(chart.points.map((p) => p.deckId)).toEqual(['f1', 'f2']);
  expect(chart.slots).toBe(2);
  expect(deckTotals(decks, answers).decksFinished).toBe(2);
});

it('cards answered leaves out retry and lesson answers', () => {
  const decks = [deck('f', 1), deck('x', 2, 'discarded'), deck('p', 3, 'in-progress')];
  const answers = [
    ...Array.from({ length: 120 }, (_, i) =>
      answer(decks[i % 3]?.id ?? null, i % 4 === 0 ? 'wrong' : 'correct', {
        mode: i % 2 === 0 ? 'basic' : 'advanced',
        retry: false,
      }),
    ),
    ...Array.from({ length: 3 }, () => answer('f', 'wrong', { retry: true })),
    ...Array.from({ length: 5 }, () => answer(null, 'correct', { mode: 'lesson' })),
  ];
  expect(answers).toHaveLength(128);
  expect(deckTotals(decks, answers).cardsAnswered).toBe(120);
});

it('a fresh install has no points and zero totals', () => {
  expect(recentDeckChart([], [])).toEqual({ slots: 0, points: [] });
  expect(deckTotals([], [])).toEqual({ cardsAnswered: 0, decksFinished: 0 });
});
