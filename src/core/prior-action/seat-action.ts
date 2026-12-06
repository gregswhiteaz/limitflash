import type { Seat } from '../chart/chart';
import type { PriorAction, PriorActionType } from './prior-action';

/** What one seat did before the learner, as the table shows it. */
export type ActionKind = 'fold' | 'limp' | 'complete' | 'call' | 'raise' | 're-raise';

export const ACTION_KINDS: readonly ActionKind[] = [
  'fold',
  'limp',
  'complete',
  'call',
  'raise',
  're-raise',
];

export interface SeatAction {
  readonly seat: Seat;
  readonly kind: ActionKind;
}

const CLASSIFIER_TYPE: Readonly<Record<ActionKind, PriorActionType>> = {
  fold: 'fold',
  limp: 'call',
  complete: 'call',
  call: 'call',
  raise: 'raise',
  're-raise': 'raise',
};

/** Same order and seats; fold→fold, limp|complete|call→call, raise|re-raise→raise. Input untouched. */
export function toClassifierActions(actions: readonly SeatAction[]): PriorAction[] {
  return actions.map(({ seat, kind }) => ({ seat, type: CLASSIFIER_TYPE[kind] }));
}
