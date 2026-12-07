import { describe, expect, it } from 'vitest';
import { SEATS, SITUATIONS, type Seat, type Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { createRandom } from '../random/random';
import type { RecordMode } from '../record/answer-record';
import { isCounted } from '../record/counted-answers';
import { rankChanges, rankChangeText, rankOf, type RankAnswer, type RankChange } from './rank';

// TASK-9.10 SPEC-06: rankChanges replays the history once and names each change caused by the deck's answers.

type A = RankAnswer & { readonly deckId: string | null };

const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);
const basic = (grade: GradeLevel, deckId: string | null = 'old', retry = false): A => ({
  mode: 'basic',
  spot: null,
  grade,
  deckId,
  retry,
});
const adv = (seat: Seat, situation: Situation, grade: GradeLevel, deckId = 'old'): A => ({
  mode: 'advanced',
  spot: { seat, situation },
  grade,
  deckId,
});

/** The rank before and after each counted `deckId` answer, by full rankOf calls. */
function naive(history: readonly A[], deckId: string): RankChange<A>[] {
  const out: RankChange<A>[] = [];
  history.forEach((answer, i) => {
    if (answer.deckId !== deckId || !isCounted(answer)) return;
    const from = rankOf(history.slice(0, i));
    const to = rankOf(history.slice(0, i + 1));
    if (from !== to) out.push({ answer, from, to });
  });
  return out;
}

describe('rankChanges', () => {
  it('names the worked examples of the spec', () => {
    // AC#1: 95 Basic Correct, then 20 Correct deck answers: Novice → Apprentice on answer 5.
    const deck1 = times(20, () => basic('correct', 'd'));
    expect(rankChanges([...times(95, () => basic('correct')), ...deck1], 'd')).toEqual([
      { answer: deck1[4], from: 'novice', to: 'apprentice' },
    ]);

    // AC#2: Regular, then a Wrong Advanced answer and 19 Correct ones: Regular → Apprentice on answer 1.
    const r2 = [
      ...times(100, () => basic('correct')),
      ...times(50, () => adv('UTG', 'unopened', 'correct')),
      ...times(50, () => adv('CO', 'limpers', 'correct')),
      ...times(85, () => adv('BTN', 'raise', 'correct')),
      ...times(15, () => adv('BTN', 'raise', 'wrong')),
    ];
    expect(rankOf(r2)).toBe('regular');
    const deck2 = [
      adv('UTG', 'unopened', 'wrong', 'd'),
      ...times(19, () => adv('CO', 'limpers', 'correct', 'd')),
    ];
    expect(rankChanges([...r2, ...deck2], 'd')).toEqual([
      { answer: deck2[0], from: 'regular', to: 'apprentice' },
    ]);

    // AC#3: a rise then a fall, both named in order; the Wrong card's retry is not counted.
    const h3 = [
      ...times(19, () => basic('correct')),
      ...times(15, () => basic('wrong')),
      ...times(65, () => basic('correct')),
    ];
    expect(rankOf(h3)).toBe('novice');
    const deck3 = [
      basic('correct', 'd'),
      basic('wrong', 'd'),
      ...times(3, () => basic('correct', 'd')),
      basic('correct', 'd', true),
      ...times(15, () => basic('correct', 'd')),
    ];
    expect(rankChanges([...h3, ...deck3], 'd')).toEqual([
      { answer: deck3[0], from: 'novice', to: 'apprentice' },
      { answer: deck3[1], from: 'apprentice', to: 'novice' },
    ]);

    // Retry at the threshold: the Correct retry names nothing, the next counted Correct answer does.
    const deck4 = [
      basic('wrong', 'd'),
      ...times(3, () => basic('correct', 'd')),
      basic('correct', 'd', true),
      basic('correct', 'd'),
      basic('correct', 'd'),
    ];
    expect(rankChanges([...times(95, () => basic('correct')), ...deck4], 'd')).toEqual([
      { answer: deck4[5], from: 'novice', to: 'apprentice' },
    ]);
  });

  it('skips retry and lesson answers of the deck, even at the threshold', () => {
    const lesson: A = { mode: 'lesson', spot: null, grade: 'correct', deckId: 'd' };
    const retry = basic('correct', 'd', true);
    const last = basic('correct', 'd');
    const history = [...times(99, () => basic('correct')), retry, lesson, last];
    expect(rankChanges(history.slice(0, 101), 'd')).toEqual([]);
    expect(rankChanges(history, 'd')).toEqual([{ answer: last, from: 'novice', to: 'apprentice' }]);
  });

  it('leaves out changes caused by other decks, which still set the next from', () => {
    // 85 of 100 Correct: Apprentice.
    const prefix = [
      basic('correct'),
      basic('correct'),
      basic('wrong'),
      ...times(83, () => basic('correct')),
      ...times(14, () => basic('wrong')),
    ];
    expect(rankOf(prefix)).toBe('apprentice');
    const d1 = basic('correct', 'd');
    const other = basic('wrong', 'other');
    const d2 = basic('correct', 'd');
    const history = [...prefix, d1, other, d2];
    expect(rankOf([...prefix, d1, other])).toBe('novice');
    expect(rankChanges(history, 'd')).toEqual([{ answer: d2, from: 'novice', to: 'apprentice' }]);
    expect(rankChanges(history, 'other')).toEqual([
      { answer: other, from: 'apprentice', to: 'novice' },
    ]);
    expect(rankChanges(history, 'none')).toEqual([]);
  });

  it('names a jump of two ranks as one change', () => {
    // Level 2 holds 49 cards; levels 3–5 already pass, so the 50th limpers card unlocks levels 3–6 at once.
    const history = [
      ...times(100, () => basic('correct')),
      ...times(50, () => adv('UTG', 'unopened', 'correct')),
      ...times(49, () => adv('CO', 'limpers', 'correct')),
      ...times(50, () => adv('BTN', 'raise', 'correct')),
      ...times(50, () => adv('CO', 'raise-and-calls', 'correct')),
      ...times(50, () => adv('BTN', 're-raise', 'correct')),
    ];
    expect(rankOf(history)).toBe('apprentice');
    const jump = adv('CO', 'limpers', 'correct', 'd');
    expect(rankChanges([...history, jump], 'd')).toEqual([
      { answer: jump, from: 'apprentice', to: 'solid' },
    ]);
  });

  it('equals the prefix-by-prefix rankOf list on seeded histories', () => {
    const modes: readonly RecordMode[] = ['advanced', 'focus', 'lesson'];
    const others: readonly GradeLevel[] = ['acceptable', 'wrong'];
    let changed = 0;
    for (let seed = 0; seed < 200; seed++) {
      const random = createRandom(seed);
      const earlier = random.int(251);
      const deck = random.int(31);
      // Mostly Basic answers near 85% Correct, so many histories cross the Apprentice threshold.
      const basicShare = 50 + random.int(51);
      const correct = 75 + random.int(21);
      const history: A[] = [];
      for (let i = 0; i < earlier + deck; i++) {
        const mode = random.int(100) < basicShare ? 'basic' : random.pick(modes);
        history.push({
          mode,
          spot:
            mode === 'basic' || random.int(20) === 0
              ? null
              : { seat: random.pick(SEATS), situation: random.pick(SITUATIONS) },
          grade: random.int(100) < correct ? 'correct' : random.pick(others),
          major: random.int(10) === 0,
          retry: random.int(10) === 0,
          deckId: i < earlier ? 'old' : random.int(5) === 0 ? random.pick(['x', null]) : 'd',
        });
      }
      const expected = naive(history, 'd');
      changed += expected.length;
      expect(rankChanges(history, 'd'), `seed ${seed}`).toEqual(expected);
    }
    expect(changed).toBeGreaterThan(0);
  }, 30_000);

  it('rankChangeText names both ranks', () => {
    expect(rankChangeText({ from: 'novice', to: 'apprentice' })).toBe('Rank: Novice → Apprentice');
    expect(rankChangeText({ from: 'casino-ready', to: 'solid' })).toBe(
      'Rank: Casino-ready → Solid',
    );
  });

  it('does not mutate its input and gives [] for an empty history', () => {
    const history = [...times(99, () => basic('correct')), basic('correct', 'd')];
    const copy = history.map((a) => ({ ...a }));
    rankChanges(history, 'd');
    expect(history).toEqual(copy);
    expect(rankChanges([], 'd')).toEqual([]);
  });
});
