import { accuracyOf, type Accuracy } from '../accuracy/accuracy';
import { newestUnlockedLevel, type Level, type LevelAnswer } from '../level/level';
import { isAdvancedCard } from '../mastery/mastery';
import { countedAnswers } from '../record/counted-answers';

// REQ-031.1–.3: the readiness rank, computed from the counted answer history. TASK-9.3 adds Solid and Casino-ready.

export type RankId = 'novice' | 'apprentice' | 'regular';
/** Ascending. */
export const RANKS: readonly RankId[] = ['novice', 'apprentice', 'regular'];
export const RANK_NAMES: Readonly<Record<RankId, string>> = {
  novice: 'Novice',
  apprentice: 'Apprentice',
  regular: 'Regular',
};

/** One answer as the rank reads it. An AnswerRecord fits. */
export type RankAnswer = LevelAnswer;
/** basic: mode 'basic'; advanced: isAdvancedCard. */
export type RankPool = 'basic' | 'advanced';

export type RankCondition =
  /** An earlier rule is met. */
  | { readonly kind: 'rule'; readonly rank: RankId }
  /** At least `min` counted pool cards. */
  | { readonly kind: 'answered'; readonly pool: RankPool; readonly min: number }
  /** The pool's last ≤ `window` counted cards are at least `percent`% Correct or Acceptable (raw ratio). */
  | {
      readonly kind: 'accuracy';
      readonly pool: RankPool;
      readonly window: number;
      readonly percent: number;
    }
  /** Levels 1..through are unlocked. */
  | { readonly kind: 'levels'; readonly through: Level };

export interface RankRule {
  readonly rank: Exclude<RankId, 'novice'>;
  readonly conditions: readonly RankCondition[];
}

/** Ascending rank order; a `rule` condition names only an earlier rule. */
export const RANK_RULES: readonly RankRule[] = [
  {
    rank: 'apprentice',
    conditions: [
      { kind: 'accuracy', pool: 'basic', window: 100, percent: 85 },
      { kind: 'answered', pool: 'basic', min: 100 },
    ],
  },
  {
    rank: 'regular',
    conditions: [
      { kind: 'rule', rank: 'apprentice' },
      { kind: 'levels', through: 3 },
      { kind: 'accuracy', pool: 'advanced', window: 100, percent: 85 },
    ],
  },
];

/** value: rule → boolean; answered → card count; accuracy → Accuracy over the window; levels → newest unlocked level. */
export type ConditionResult =
  | {
      readonly condition: Extract<RankCondition, { kind: 'rule' }>;
      readonly met: boolean;
      readonly value: boolean;
    }
  | {
      readonly condition: Extract<RankCondition, { kind: 'answered' }>;
      readonly met: boolean;
      readonly value: number;
    }
  | {
      readonly condition: Extract<RankCondition, { kind: 'accuracy' }>;
      readonly met: boolean;
      readonly value: Accuracy;
    }
  | {
      readonly condition: Extract<RankCondition, { kind: 'levels' }>;
      readonly met: boolean;
      readonly value: Level;
    };

export interface RuleResult {
  readonly rank: RankId;
  readonly met: boolean;
  readonly conditions: readonly ConditionResult[];
}

export interface RankEvaluation {
  readonly rank: RankId;
  readonly rules: readonly RuleResult[];
}

/** True when acc.ratio is non-null and ≥ percent/100 (raw ratio, never the rounded figure). */
export function meetsPercent(acc: Accuracy, percent: number): boolean {
  return acc.ratio !== null && acc.ratio >= percent / 100;
}

/** Evaluates every rule over the counted history (oldest first, input untouched). rank = last met rule's rank,
 *  else 'novice'. */
export function evaluateRank(history: Iterable<RankAnswer>): RankEvaluation {
  const all = [...history];
  const counted = countedAnswers(all);
  const pools: Record<RankPool, readonly RankAnswer[]> = {
    basic: counted.filter((a) => a.mode === 'basic'),
    advanced: counted.filter(isAdvancedCard),
  };
  const newest = newestUnlockedLevel(all);
  const rules: RuleResult[] = [];

  const evaluate = (condition: RankCondition): ConditionResult => {
    switch (condition.kind) {
      case 'rule': {
        const met = rules.find((r) => r.rank === condition.rank)?.met === true;
        return { condition, met, value: met };
      }
      case 'answered': {
        const value = pools[condition.pool].length;
        return { condition, met: value >= condition.min, value };
      }
      case 'accuracy': {
        const value = accuracyOf(pools[condition.pool].slice(-condition.window));
        return { condition, met: meetsPercent(value, condition.percent), value };
      }
      case 'levels':
        return { condition, met: newest >= condition.through, value: newest };
    }
  };

  for (const { rank, conditions } of RANK_RULES) {
    const results = conditions.map(evaluate);
    rules.push({ rank, met: results.every((r) => r.met), conditions: results });
  }
  return { rank: rules.findLast((r) => r.met)?.rank ?? 'novice', rules };
}

/** The current rank: evaluateRank(history).rank. */
export function rankOf(history: Iterable<RankAnswer>): RankId {
  return evaluateRank(history).rank;
}
