import type { GradeLevel } from '../grade/grade';

/** One answered card as accuracy reads it. A Grade or an answer record fits. */
export interface GradedAnswer {
  readonly grade: GradeLevel;
  /** True when the answer timer ran out: counts as answered Wrong (REQ-009.2). */
  readonly timedOut?: boolean;
}

/** Counts over a set of answered cards. correct + acceptable + wrong === answered. */
export interface Accuracy {
  readonly answered: number;
  readonly correct: number;
  readonly acceptable: number;
  readonly wrong: number; // time-outs included
  /** (correct + acceptable) / answered, unrounded; null when answered is 0. Rank thresholds compare this. */
  readonly ratio: number | null;
}

const ECHO_CHARS = 20;

/** Counts answers (REQ-009). Throws RangeError('Unknown grade <value>') for a grade outside GradeLevel. */
export function accuracyOf(answers: Iterable<GradedAnswer>): Accuracy {
  let correct = 0;
  let acceptable = 0;
  let wrong = 0;
  for (const { grade, timedOut } of answers) {
    if (timedOut === true || grade === 'wrong') wrong++;
    else if (grade === 'correct') correct++;
    else if (grade === 'acceptable') acceptable++;
    else {
      const text = String(grade);
      const shown = text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
      throw new RangeError(`Unknown grade ${shown}`);
    }
  }
  const answered = correct + acceptable + wrong;
  return {
    answered,
    correct,
    acceptable,
    wrong,
    ratio: answered === 0 ? null : (correct + acceptable) / answered,
  };
}

/** "95.0%": one decimal, half away from zero (REQ-009.1); "—" when answered is 0 (REQ-009.4). */
export function formatPercent(acc: Accuracy): string {
  if (acc.answered === 0) return '—';
  // Exact integer rounding: tenths = floor(1000·c/a + ½); c/a ≥ 0, so half up is half away from zero.
  const n = 2000 * (acc.correct + acc.acceptable) + acc.answered;
  const d = 2 * acc.answered;
  const tenths = (n - (n % d)) / d;
  return `${Math.trunc(tenths / 10)}.${tenths % 10}%`;
}

/** "<acceptable> Acceptable", e.g. "1 Acceptable", "0 Acceptable" (REQ-009.3). */
export function formatAcceptable(acc: Accuracy): string {
  return `${acc.acceptable} Acceptable`;
}

/** Percentage with the Acceptable count beside it (REQ-009.3), e.g. "95.0% (1 Acceptable)" (Q-1, Q-2). */
export function formatAccuracy(acc: Accuracy): string {
  return `${formatPercent(acc)} (${formatAcceptable(acc)})`;
}
