import { accuracyOf, type Accuracy } from '../accuracy/accuracy';
import type { Situation } from '../chart/chart';
import { levelUnlocks, newestUnlockedLevel, type Level, type LevelAnswer } from '../level/level';
import { isAdvancedCard } from '../mastery/mastery';
import { countedAnswers } from '../record/counted-answers';

// REQ-031.1–.5: the readiness rank, computed from the counted answer history.

export type RankId = 'novice' | 'apprentice' | 'regular' | 'solid' | 'casino-ready';
/** Ascending. */
export const RANKS: readonly RankId[] = [
  'novice',
  'apprentice',
  'regular',
  'solid',
  'casino-ready',
];
export const RANK_NAMES: Readonly<Record<RankId, string>> = {
  novice: 'Novice',
  apprentice: 'Apprentice',
  regular: 'Regular',
  solid: 'Solid',
  'casino-ready': 'Casino-ready',
};

/** One answer as the rank reads it. An AnswerRecord fits. */
export interface RankAnswer extends LevelAnswer {
  /** A Major error iff true; a time-out is stored false. */
  readonly major?: boolean;
}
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
  | { readonly kind: 'levels'; readonly through: Level }
  /** Each listed situation appears among the Advanced pool's last ≤ `window` counted cards. */
  | {
      readonly kind: 'situations';
      readonly window: number;
      readonly situations: readonly Situation[];
    }
  /** No Major error among the pool's last ≤ `window` counted cards. */
  | { readonly kind: 'no-major'; readonly pool: RankPool; readonly window: number };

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
  {
    rank: 'solid',
    conditions: [
      { kind: 'rule', rank: 'regular' },
      { kind: 'levels', through: 6 },
      { kind: 'accuracy', pool: 'advanced', window: 200, percent: 90 },
    ],
  },
  {
    rank: 'casino-ready',
    conditions: [
      { kind: 'rule', rank: 'solid' },
      { kind: 'accuracy', pool: 'advanced', window: 200, percent: 95 },
      {
        kind: 'situations',
        window: 200,
        situations: [
          'unopened',
          'limpers',
          'raise',
          'raise-and-calls',
          're-raise',
          're-raise-not-mine',
          'blind-defence-early',
          'blind-defence',
        ],
      },
      { kind: 'no-major', pool: 'advanced', window: 100 },
    ],
  },
];

/** value: rule → boolean; answered → card count; accuracy → Accuracy over the window; levels → newest unlocked level;
 *  situations → the listed situations present in the window, in list order; no-major → Major count in the window. */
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
    }
  | {
      readonly condition: Extract<RankCondition, { kind: 'situations' }>;
      readonly met: boolean;
      readonly value: readonly Situation[];
    }
  | {
      readonly condition: Extract<RankCondition, { kind: 'no-major' }>;
      readonly met: boolean;
      readonly value: number;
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

type RankPools = Readonly<Record<RankPool, readonly RankAnswer[]>>;

/** Evaluates RANK_RULES in order over the counted pools and the newest unlocked level. */
function evaluateRules(pools: RankPools, newest: Level): RankEvaluation {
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
      case 'situations': {
        const seen = new Set(pools.advanced.slice(-condition.window).map((a) => a.spot?.situation));
        const value = condition.situations.filter((s) => seen.has(s));
        return { condition, met: value.length === condition.situations.length, value };
      }
      case 'no-major': {
        const value = pools[condition.pool]
          .slice(-condition.window)
          .filter((a) => a.major === true).length;
        return { condition, met: value === 0, value };
      }
    }
  };

  for (const { rank, conditions } of RANK_RULES) {
    const results = conditions.map(evaluate);
    rules.push({ rank, met: results.every((r) => r.met), conditions: results });
  }
  return { rank: rules.findLast((r) => r.met)?.rank ?? 'novice', rules };
}

/** Evaluates every rule over the counted history (oldest first, input untouched). rank = last met rule's rank,
 *  else 'novice'. */
export function evaluateRank(history: Iterable<RankAnswer>): RankEvaluation {
  const all = [...history];
  const counted = countedAnswers(all);
  return evaluateRules(
    { basic: counted.filter((a) => a.mode === 'basic'), advanced: counted.filter(isAdvancedCard) },
    newestUnlockedLevel(all),
  );
}

/** The current rank: evaluateRank(history).rank. */
export function rankOf(history: Iterable<RankAnswer>): RankId {
  return evaluateRank(history).rank;
}

/** Whichever of `a` and `b` comes later in RANKS. */
export function higherRank(a: RankId, b: RankId): RankId {
  return RANKS.indexOf(a) >= RANKS.indexOf(b) ? a : b;
}

/** `value` when it is one of the RANKS ids (case-sensitive), else null. */
export function parseRankId(value: unknown): RankId | null {
  return RANKS.find((rank) => rank === value) ?? null;
}

export interface RankStep {
  readonly from: RankId;
  readonly to: RankId;
}

export interface RankChange<T> extends RankStep {
  /** The counted deck answer after which the rank became `to`. */
  readonly answer: T;
}

/** REQ-027.3: each counted answer with this `deckId` after which the rank differs from the rank just before it, in
 *  history order. One pass over `history` (TASK-9.10 D-3); the input is untouched. */
export function rankChanges<T extends RankAnswer & { readonly deckId?: string | null }>(
  history: Iterable<T>,
  deckId: string,
): readonly RankChange<T>[] {
  const all = [...history];
  const counted = countedAnswers(all);
  const first = counted.findIndex((a) => a.deckId === deckId);
  if (first === -1) return [];
  const unlocks = levelUnlocks(all);
  let unlock = 0;
  let newest: Level = 1;
  const pools: Record<RankPool, RankAnswer[]> = { basic: [], advanced: [] };
  const changes: RankChange<T>[] = [];
  let prev: RankId = 'novice';
  counted.forEach((answer, i) => {
    if (i === first) prev = evaluateRules(pools, newest).rank;
    if (answer.mode === 'basic') pools.basic.push(answer);
    if (isAdvancedCard(answer)) pools.advanced.push(answer);
    // levelUnlocks reports counted answers in the same order, by identity.
    const next = unlocks[unlock];
    if (next?.answer === answer) {
      newest = next.levels.at(-1) ?? newest;
      unlock += 1;
    }
    if (i < first) return;
    const rank = evaluateRules(pools, newest).rank;
    if (answer.deckId === deckId && rank !== prev) changes.push({ answer, from: prev, to: rank });
    prev = rank;
  });
  return changes;
}

/** The deck summary's line for one rank change (TASK-9.10 Q-1). */
export function rankChangeText({ from, to }: RankStep): string {
  return `Rank: ${RANK_NAMES[from]} → ${RANK_NAMES[to]}`;
}
