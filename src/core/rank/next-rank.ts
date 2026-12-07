import { formatPercent, type Accuracy } from '../accuracy/accuracy';
import type { Situation } from '../chart/chart';
import { LEVELS } from '../level/level';
import {
  RANK_NAMES,
  RANKS,
  type ConditionResult,
  type RankEvaluation,
  type RankPool,
  type RuleResult,
} from './rank';

// REQ-031.7: the rank above the current rank and each condition of its rule.

export const TOP_RANK_TEXT = 'Top rank reached';

const POOL_NAMES: Readonly<Record<RankPool, string>> = { basic: 'Basic', advanced: 'Advanced' };

/** The rule result for the rank above `evaluation.rank` (never the best); null at the top rank. */
export function nextRankRule(evaluation: RankEvaluation): RuleResult | null {
  const next = RANKS[RANKS.indexOf(evaluation.rank) + 1];
  if (next === undefined) return null;
  const rule = evaluation.rules.find((r) => r.rank === next);
  if (rule === undefined) throw new Error(`No rule for rank ${next}`);
  return rule;
}

/** The row text for one condition, e.g. "Basic cards answered: 0 (needs 100)". yes/no comes from `met` only. */
export function conditionText(result: ConditionResult): string {
  const { condition, met } = result;
  // TS narrows `condition` by its kind but not `result.value`, so each branch names the value's type.
  switch (condition.kind) {
    case 'rule':
      return `${RANK_NAMES[condition.rank]} met: ${met ? 'yes' : 'no'}`;
    case 'levels': {
      const { through } = condition;
      const label =
        through === LEVELS.length
          ? `All ${through} levels unlocked`
          : `Levels 1 to ${through} unlocked`;
      const reached = Math.min(result.value as number, through);
      return `${label}: ${met ? 'yes' : 'no'} (${reached} of ${through})`;
    }
    case 'accuracy':
      return (
        `${POOL_NAMES[condition.pool]} accuracy over the last ${condition.window} cards: ` +
        `${formatPercent(result.value as Accuracy)} (needs ${condition.percent.toFixed(1)}%)`
      );
    case 'answered':
      return `${POOL_NAMES[condition.pool]} cards answered: ${result.value as number} (needs ${condition.min})`;
    case 'situations': {
      const n = condition.situations.length;
      const seen = (result.value as readonly Situation[]).length;
      return `Situations in the last ${condition.window} cards: ${seen} of ${n} (needs ${n})`;
    }
    case 'no-major':
      return `Major errors in the last ${condition.window} cards: ${result.value as number} (needs 0)`;
  }
}
