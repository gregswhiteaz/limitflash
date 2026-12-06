import type { Seat } from '../chart/chart';
import type { ActionKind, SeatAction } from './seat-action';

const THIRD_PERSON: Readonly<Record<Exclude<ActionKind, 'fold'>, string>> = {
  limp: 'limps',
  complete: 'completes',
  call: 'calls',
  raise: 'raises',
  're-raise': 're-raises',
};

/** The one line of text for `prior` (acting order, blind posts excluded) with `learner` to act. Never throws. */
export function actionLine(prior: readonly SeatAction[], learner: Seat): string {
  const tail = `You're on the ${learner}.`;
  const clauses: string[] = [];
  for (const { seat, kind } of prior) {
    if (kind === 'fold') continue;
    if (seat === learner) clauses.push(`${clauses.length === 0 ? 'You' : 'you'} ${kind}`);
    else clauses.push(`${seat} ${THIRD_PERSON[kind]}`);
  }
  if (clauses.length > 0) return `${clauses.join(', ')}. ${tail}`;
  return prior.length === 0 ? `You're first to act. ${tail}` : `Folded to you. ${tail}`;
}
