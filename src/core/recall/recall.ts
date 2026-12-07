import { accuracyOf, type Accuracy, type GradedAnswer } from '../accuracy/accuracy';
import type { SpotId } from '../chart/chart';
import type { HandClass } from '../chart/hand-class';
import { meetsPercent } from '../rank/rank';
import { cardKey } from '../schedule/schedule';

/** The missed-card recall target (REQ-030.9). */
export const RECALL_TARGET_PERCENT = 80;

/** One answer as recall reads it. An AnswerRecord fits. */
export interface RecallAnswer extends GradedAnswer {
  readonly mode: string;
  readonly hand: HandClass;
  readonly spot: SpotId | null;
  readonly retry?: boolean;
}

/** Accuracy over the first reviews of missed cards (REQ-030.7); answered = number of reviews. Pure; history oldest
 *  first. Retry answers are skipped. Lesson Wrongs mark a card missed, but a lesson answer is never a review. One
 *  answer is at most one review (D-1). */
export function missedCardRecall(history: Iterable<RecallAnswer>): Accuracy {
  const pending = new Set<string>();
  const reviews: RecallAnswer[] = [];
  for (const a of history) {
    if (a.retry === true) continue;
    const key = cardKey(a.hand, a.spot);
    if (a.mode !== 'lesson' && pending.delete(key)) reviews.push(a);
    if (a.timedOut === true || a.grade === 'wrong') pending.add(key);
  }
  return accuracyOf(reviews);
}

/** 'Target met' when the raw ratio reaches RECALL_TARGET_PERCENT, else 'Below target'; null with no reviews. */
export function recallTargetMark(acc: Accuracy): 'Target met' | 'Below target' | null {
  if (acc.answered === 0) return null;
  return meetsPercent(acc, RECALL_TARGET_PERCENT) ? 'Target met' : 'Below target';
}

/** "0 reviews", "1 review", "2 reviews". */
export function reviewsText(reviews: number): string {
  return `${reviews} ${reviews === 1 ? 'review' : 'reviews'}`;
}
