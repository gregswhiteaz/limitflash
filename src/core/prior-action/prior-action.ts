import type { Seat, Situation } from '../chart/chart';

/** What one seat did before the learner acts. Blind posts are not actions. */
export type PriorActionType = 'fold' | 'call' | 'raise';

export interface PriorAction {
  readonly seat: Seat;
  readonly type: PriorActionType;
}

/** Raisers whose single raise into SB or BB reads blind-defence-early (TLH EARLY_RAISERS['full-ring']). */
export const EARLY_RAISERS: readonly Seat[] = ['UTG', 'UTG+1', 'MP', 'LJ'];

/**
 * The situation the learner faces, by TLH Trainer's situationOf rules at 9 seats.
 * `actions`: the preflop actions before the learner acts, in acting order, blind posts excluded.
 */
export function classifyPriorAction(actions: readonly PriorAction[], learner: Seat): Situation {
  const raises = actions.filter((a) => a.type === 'raise');
  if (raises.length === 0) {
    return actions.some((a) => a.type === 'call' && a.seat !== learner) ? 'limpers' : 'unopened';
  }
  if (raises.length > 1) {
    return raises.some((a) => a.seat === learner) ? 're-raise' : 're-raise-not-mine';
  }
  const raise = raises[0] as PriorAction;
  if (learner === 'SB' || learner === 'BB') {
    return EARLY_RAISERS.includes(raise.seat) ? 'blind-defence-early' : 'blind-defence';
  }
  const after = actions.slice(actions.indexOf(raise) + 1);
  return after.some((a) => a.type === 'call') ? 'raise-and-calls' : 'raise';
}
