import { describe, expect, it } from 'vitest';
import type { Accuracy } from '../accuracy/accuracy';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { conditionText, nextRankRule, TOP_RANK_TEXT } from './next-rank';
import {
  evaluateRank,
  RANK_RULES,
  type ConditionResult,
  type RankId,
  type RankCondition,
  type RankEvaluation,
} from './rank';

const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);
const adv = (seat: Seat, situation: Situation, grade: GradeLevel) => ({
  mode: 'advanced' as const,
  spot: { seat, situation },
  grade,
});
const acc = (credited: number, answered: number): Accuracy => ({
  answered,
  correct: credited,
  acceptable: 0,
  wrong: answered - credited,
  ratio: answered === 0 ? null : credited / answered,
});

/** The condition of `kind` in the rule for `rank`. */
function cond<K extends RankCondition['kind']>(
  rank: string,
  kind: K,
): Extract<RankCondition, { kind: K }> {
  const found = RANK_RULES.find((r) => r.rank === rank)?.conditions.find((c) => c.kind === kind);
  if (found === undefined) throw new Error(`no ${kind} in ${rank}`);
  return found as Extract<RankCondition, { kind: K }>;
}

const text = (result: unknown) => conditionText(result as ConditionResult);

describe('conditionText', () => {
  it('names the earlier rank with yes or no', () => {
    expect(text({ condition: cond('regular', 'rule'), met: true, value: true })).toBe(
      'Apprentice met: yes',
    );
    expect(text({ condition: cond('casino-ready', 'rule'), met: false, value: false })).toBe(
      'Solid met: no',
    );
  });

  it('caps the levels count at the target and says All 6 for the last level', () => {
    expect(text({ condition: cond('regular', 'levels'), met: false, value: 2 })).toBe(
      'Levels 1 to 3 unlocked: no (2 of 3)',
    );
    expect(text({ condition: cond('regular', 'levels'), met: true, value: 5 })).toBe(
      'Levels 1 to 3 unlocked: yes (3 of 3)',
    );
    expect(text({ condition: cond('solid', 'levels'), met: false, value: 5 })).toBe(
      'All 6 levels unlocked: no (5 of 6)',
    );
    expect(text({ condition: cond('solid', 'levels'), met: true, value: 6 })).toBe(
      'All 6 levels unlocked: yes (6 of 6)',
    );
  });

  it('shows accuracy with one decimal, a dash for no cards and the threshold', () => {
    expect(text({ condition: cond('apprentice', 'accuracy'), met: false, value: acc(0, 0) })).toBe(
      'Basic accuracy over the last 100 cards: — (needs 85.0%)',
    );
    expect(text({ condition: cond('regular', 'accuracy'), met: false, value: acc(80, 100) })).toBe(
      'Advanced accuracy over the last 100 cards: 80.0% (needs 85.0%)',
    );
    expect(text({ condition: cond('solid', 'accuracy'), met: true, value: acc(180, 200) })).toBe(
      'Advanced accuracy over the last 200 cards: 90.0% (needs 90.0%)',
    );
  });

  it('marks 189 of 199 as not met although it rounds to the 95.0% threshold', () => {
    const history = [
      ...times(10, () => adv('BTN', 'raise', 'wrong')),
      ...times(189, () => adv('BTN', 'raise', 'correct')),
    ];
    const casino = evaluateRank(history).rules.find((r) => r.rank === 'casino-ready');
    const accuracy = casino?.conditions.find((c) => c.condition.kind === 'accuracy');
    expect(accuracy?.met).toBe(false);
    expect(text(accuracy)).toBe('Advanced accuracy over the last 200 cards: 95.0% (needs 95.0%)');
  });

  it('shows the answered count against its minimum', () => {
    expect(text({ condition: cond('apprentice', 'answered'), met: false, value: 0 })).toBe(
      'Basic cards answered: 0 (needs 100)',
    );
    expect(text({ condition: cond('apprentice', 'answered'), met: true, value: 140 })).toBe(
      'Basic cards answered: 140 (needs 100)',
    );
  });

  it('counts the situations seen out of all listed', () => {
    const condition = cond('casino-ready', 'situations');
    expect(text({ condition, met: false, value: condition.situations.slice(0, 7) })).toBe(
      'Situations in the last 200 cards: 7 of 8 (needs 8)',
    );
    expect(text({ condition, met: true, value: condition.situations })).toBe(
      'Situations in the last 200 cards: 8 of 8 (needs 8)',
    );
  });

  it('counts Major errors against zero', () => {
    expect(text({ condition: cond('casino-ready', 'no-major'), met: false, value: 1 })).toBe(
      'Major errors in the last 100 cards: 1 (needs 0)',
    );
    expect(text({ condition: cond('casino-ready', 'no-major'), met: true, value: 0 })).toBe(
      'Major errors in the last 100 cards: 0 (needs 0)',
    );
  });
});

describe('nextRankRule', () => {
  const rules = evaluateRank([]).rules;
  const at = (rank: RankId): RankEvaluation => ({ rank, rules });

  it('returns the rule result of the rank above the current rank', () => {
    expect(nextRankRule(at('novice'))).toBe(rules[0]);
    expect(nextRankRule(at('apprentice'))).toBe(rules[1]);
    expect(nextRankRule(at('regular'))).toBe(rules[2]);
    expect(nextRankRule(at('solid'))).toBe(rules[3]);
    expect(rules.map((r) => r.rank)).toEqual(['apprentice', 'regular', 'solid', 'casino-ready']);
  });

  it('returns null at Casino-ready', () => {
    expect(nextRankRule(at('casino-ready'))).toBeNull();
    expect(TOP_RANK_TEXT).toBe('Top rank reached');
  });

  it('throws when the rule for the next rank is missing', () => {
    expect(() => nextRankRule({ rank: 'novice', rules: [] })).toThrow(
      'No rule for rank apprentice',
    );
  });
});
