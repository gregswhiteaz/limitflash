import { describe, expect, it } from 'vitest';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { createRandom } from '../random/random';
import { RECORD_MODES } from '../record/answer-record';
import {
  LEVEL_SITUATIONS,
  LEVELS,
  levelOf,
  levelUnlockedText,
  levelUnlocks,
  newestUnlockedLevel,
  UNLOCK_WINDOW,
  type Level,
  type LevelAnswer,
} from './level';

// TASK-7.8 SPEC-06: levelUnlocks and levelUnlockedText.

const SEAT_OF: Record<Situation, Seat> = {
  unopened: 'CO',
  limpers: 'BTN',
  raise: 'CO',
  'raise-and-calls': 'BTN',
  're-raise': 'CO',
  're-raise-not-mine': 'BB',
  'blind-defence-early': 'BB',
  'blind-defence': 'SB',
};

const one = (
  situation: Situation,
  grade: GradeLevel,
  extra: Partial<LevelAnswer> = {},
): LevelAnswer => ({
  mode: 'advanced',
  spot: { seat: SEAT_OF[situation], situation },
  grade,
  ...extra,
});
const many = (n: number, situation: Situation, grade: GradeLevel): LevelAnswer[] =>
  Array.from({ length: n }, () => one(situation, grade));
/** 49 level-1 answers: 5 Wrong, then 44 Correct. */
const h49 = (): LevelAnswer[] => [
  ...many(5, 'unopened', 'wrong'),
  ...many(44, 'unopened', 'correct'),
];
const window = (level: Level): LevelAnswer[] =>
  many(UNLOCK_WINDOW, LEVEL_SITUATIONS[level][0] as Situation, 'correct');

describe('levelUnlocks', () => {
  it('(a) reports the answer that crosses the threshold and nothing below it', () => {
    const correct = one('unopened', 'correct');
    const unlocks = levelUnlocks([...h49(), correct]);
    expect(unlocks).toHaveLength(1);
    expect(unlocks[0]?.answer).toBe(correct);
    expect(unlocks[0]?.levels).toEqual([2]);

    expect(levelUnlocks([...h49(), one('unopened', 'wrong')])).toEqual([]);

    const acceptable = one('unopened', 'acceptable');
    const viaAcceptable = levelUnlocks([...h49(), acceptable]);
    expect(viaAcceptable).toHaveLength(1);
    expect(viaAcceptable[0]?.answer).toBe(acceptable);
    expect(viaAcceptable[0]?.levels).toEqual([2]);

    // 6 Wrong then 44 Correct: 44/50. One more Correct slides the oldest Wrong out: 45/50.
    const sixWrong = [...many(6, 'unopened', 'wrong'), ...many(44, 'unopened', 'correct')];
    expect(levelUnlocks(sixWrong)).toEqual([]);
    const sliding = one('unopened', 'correct');
    const slid = levelUnlocks([...sixWrong, sliding]);
    expect(slid).toHaveLength(1);
    expect(slid[0]?.answer).toBe(sliding);
    expect(slid[0]?.levels).toEqual([2]);
  });

  it('(b) retry, lesson, basic and spot-null answers at the threshold give no entry', () => {
    const notCounted: LevelAnswer[] = [
      one('unopened', 'correct', { retry: true }),
      one('unopened', 'correct', { mode: 'lesson' }),
      one('unopened', 'correct', { mode: 'basic' }),
      { mode: 'advanced', spot: null, grade: 'correct' },
    ];
    for (const answer of notCounted) {
      expect(levelUnlocks([...h49(), answer])).toEqual([]);
    }
    const focus = one('unopened', 'correct', { mode: 'focus' });
    expect(levelUnlocks([...h49(), focus])).toEqual([{ answer: focus, levels: [2] }]);
  });

  it('(c) an answer that exposes a full higher window unlocks both levels at once', () => {
    const last = one('unopened', 'correct');
    const history = [...window(2), ...many(49, 'unopened', 'correct'), last];
    expect(levelUnlocks(history)).toEqual([{ answer: last, levels: [2, 3] }]);
  });

  it('(d) levels 2 to 6 unlock in turn and nothing comes after level 6', () => {
    const history = [...window(1), ...window(2), ...window(3), ...window(4), ...window(5)];
    const tail = window(6);
    const unlocks = levelUnlocks([...history, ...tail, ...window(6)]);
    expect(unlocks.map((u) => u.levels)).toEqual([[2], [3], [4], [5], [6]]);
    expect(unlocks.map((u) => history.indexOf(u.answer))).toEqual([49, 99, 149, 199, 249]);
  });

  it('(e) agrees with newestUnlockedLevel on seeded random histories', () => {
    const situations = LEVELS.flatMap((l) => LEVEL_SITUATIONS[l]);
    const grades: GradeLevel[] = ['correct', 'correct', 'correct', 'acceptable', 'wrong'];
    let unlockedSome = 0;
    for (let seed = 0; seed < 200; seed++) {
      const random = createRandom(seed);
      // Weighted towards lower levels so higher ones are reached.
      const top = 1 + random.int(situations.length);
      const history: LevelAnswer[] = Array.from({ length: random.int(301) }, () => {
        const situation = random.pick(situations.slice(0, top));
        return {
          mode: random.int(8) === 0 ? random.pick(RECORD_MODES) : 'advanced',
          spot: random.int(20) === 0 ? null : { seat: SEAT_OF[situation], situation },
          grade: random.pick(grades),
          retry: random.int(10) === 0,
        };
      });
      const unlocks = levelUnlocks(history);
      const newest = newestUnlockedLevel(history);
      expect(newest, `seed ${seed}`).toBe(unlocks.at(-1)?.levels.at(-1) ?? 1);
      expect(newest, `seed ${seed}`).toBe(referenceNewest(history));
      expect(
        unlocks.flatMap((u) => u.levels),
        `seed ${seed}`,
      ).toEqual(LEVELS.filter((l) => l >= 2 && l <= newest));
      if (newest > 1) unlockedSome++;
    }
    expect(unlockedSome).toBeGreaterThan(0);
  }, 30_000);

  it('(g) does not mutate its input', () => {
    const history = [...h49(), one('unopened', 'correct')];
    const before = structuredClone(history);
    const frozen = Object.freeze([...history]);
    levelUnlocks(frozen);
    expect(history).toEqual(before);
  });

  it('(f) levelUnlockedText names each level and its situation ids', () => {
    expect(LEVELS.map(levelUnlockedText)).toEqual([
      'Level 1 unlocked: unopened',
      'Level 2 unlocked: limpers',
      'Level 3 unlocked: raise',
      'Level 4 unlocked: raise-and-calls',
      'Level 5 unlocked: re-raise, re-raise-not-mine',
      'Level 6 unlocked: blind-defence-early, blind-defence',
    ]);
  });
});

/** The TASK-5.6 rule written out on its own, so (e) does not only compare the replay with itself. */
function referenceNewest(history: readonly LevelAnswer[]): Level {
  let newest: Level = 1;
  const seen: Record<Level, LevelAnswer[]> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const a of history) {
    if (a.retry === true || a.mode === 'lesson' || a.mode === 'basic' || a.spot === null) continue;
    seen[levelOf(a.spot.situation)].push(a);
    for (;;) {
      const last = seen[newest].slice(-UNLOCK_WINDOW);
      const credited = last.filter((c) => c.grade !== 'wrong' && c.timedOut !== true).length;
      if (newest === 6 || last.length < UNLOCK_WINDOW || 10 * credited < 9 * UNLOCK_WINDOW) break;
      newest = (newest + 1) as Level;
    }
  }
  return newest;
}
