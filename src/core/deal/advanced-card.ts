import type { Card } from '../cards/cards';
import { chartCell, SEATS, type Chart, type Seat, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { EARLY_RAISERS } from '../prior-action/prior-action';
import type { SeatAction } from '../prior-action/seat-action';
import type { Random } from '../random/random';
import { DRILLABLE_SPOTS, type AdvancedCard } from './advanced-deal';
import { dealBasicCard } from './basic-deal';

/** A dealt Advanced card: spot, hand class, the two hole cards (first rank first), and the prior action. */
export interface DealtAdvancedCard extends AdvancedCard {
  readonly cards: readonly [Card, Card];
  /**
   * Every action before the learner's decision, in acting order, blind posts excluded (re-raise: includes the
   * learner's own raise and the seats after it).
   */
  readonly prior: readonly SeatAction[];
}

/** The 8 level-1 spots: DRILLABLE_SPOTS with situation 'unopened' (UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB). */
export const UNOPENED_SPOTS: readonly SpotId[] = DRILLABLE_SPOTS.filter(
  (spot) => spot.situation === 'unopened',
);

/** k distinct items of `from`, chosen uniformly with one int draw each. */
function chooseInOrder<T>(random: Random, from: readonly T[], k: number): Set<T> {
  const remaining = [...from];
  const chosen = new Set<T>();
  for (let i = 0; i < k; i++) {
    chosen.add(remaining.splice(random.int(remaining.length), 1)[0] as T);
  }
  return chosen;
}

/** raise (D-2, D-3): one raiser before the learner, 0–3 limpers before it, folds elsewhere. */
function raiseStory(random: Random, before: readonly Seat[]): SeatAction[] {
  const r = random.int(before.length);
  const limpers = chooseInOrder(random, before.slice(0, r), random.int(Math.min(3, r) + 1));
  return before.map((seat, i) => ({
    seat,
    kind: i === r ? 'raise' : limpers.has(seat) ? 'limp' : 'fold',
  }));
}

/** raise-and-calls (D-2): one raiser at least two seats before the learner, 1–2 callers after it, folds elsewhere. */
function raiseAndCallsStory(random: Random, before: readonly Seat[]): SeatAction[] {
  const r = random.int(before.length - 1);
  const between = before.slice(r + 1);
  const callers = chooseInOrder(random, between, 1 + random.int(Math.min(2, between.length)));
  return before.map((seat, i) => ({
    seat,
    kind: i === r ? 'raise' : callers.has(seat) ? 'call' : 'fold',
  }));
}

/** re-raise, UTG–SB (R-1): folds before the learner, the learner raises, one later seat re-raises, the rest fold. */
function reRaiseStory(random: Random, learner: number): SeatAction[] {
  const reRaiser = learner + 1 + random.int(SEATS.length - learner - 1);
  return SEATS.map((seat, i) => ({
    seat,
    kind: i === learner ? 'raise' : i === reRaiser ? 're-raise' : 'fold',
  }));
}

/** limpers (L-1) and the BB re-raise first round: 1–min(3, L) of `before` limp (SB completes), the rest fold. */
function limpRound(random: Random, before: readonly Seat[]): SeatAction[] {
  const chosen = chooseInOrder(random, before, 1 + random.int(Math.min(3, before.length)));
  return before.map((seat) => ({
    seat,
    kind: !chosen.has(seat) ? 'fold' : seat === 'SB' ? 'complete' : 'limp',
  }));
}

/** re-raise, BB (R-2): 1–3 limpers (SB completes), the BB raises, one limper re-raises, the other limpers fold. */
function bbReRaiseStory(random: Random): SeatAction[] {
  const round1 = limpRound(random, SEATS.slice(0, -1));
  const limpers = round1.filter((a) => a.kind !== 'fold').map((a) => a.seat);
  const j = random.int(limpers.length);
  return [
    ...round1,
    { seat: 'BB', kind: 'raise' },
    ...limpers.map((seat, i): SeatAction => ({ seat, kind: i === j ? 're-raise' : 'fold' })),
  ];
}

/** re-raise-not-mine (R-3): one raiser, one re-raiser after it and before the learner, folds elsewhere. */
function reRaiseNotMineStory(random: Random, before: readonly Seat[]): SeatAction[] {
  const r = random.int(before.length - 1);
  const j = r + 1 + random.int(before.length - 1 - r);
  return before.map((seat, i) => ({
    seat,
    kind: i === r ? 'raise' : i === j ? 're-raise' : 'fold',
  }));
}

/** blind-defence(-early) (D-2, D-4): one uniform raiser from `raisers`, folds elsewhere before the learner. */
function blindDefenceStory(
  random: Random,
  before: readonly Seat[],
  raisers: readonly Seat[],
): SeatAction[] {
  const r = random.pick(raisers);
  return before.map((seat) => ({ seat, kind: seat === r ? 'raise' : 'fold' }));
}

/**
 * The prior action up to spot.seat's decision, in acting order. unopened: all folds, no draws. limpers, raise,
 * raise-and-calls, re-raise, re-raise-not-mine, blind-defence-early and blind-defence: a random story drawn from
 * `random` (RangeError without one).
 */
export function priorActionFor({ seat, situation }: SpotId, random?: Random): SeatAction[] {
  if (!DRILLABLE_SPOTS.some((s) => s.seat === seat && s.situation === situation)) {
    throw new RangeError(`Not a drillable spot: ${seat} ${situation}`);
  }
  const before = SEATS.slice(0, SEATS.indexOf(seat));
  if (situation === 'unopened') return before.map((s) => ({ seat: s, kind: 'fold' }));
  if (random === undefined) {
    throw new RangeError(`A random source is needed for ${seat} ${situation}`);
  }
  switch (situation) {
    case 'limpers':
      return limpRound(random, before);
    case 'raise':
      return raiseStory(random, before);
    case 'raise-and-calls':
      return raiseAndCallsStory(random, before);
    case 're-raise-not-mine':
      return reRaiseNotMineStory(random, before);
    case 're-raise':
      return seat === 'BB' ? bbReRaiseStory(random) : reRaiseStory(random, before.length);
    case 'blind-defence-early':
      return blindDefenceStory(random, before, EARLY_RAISERS);
    case 'blind-defence':
      return blindDefenceStory(
        random,
        before,
        before.filter((s) => !EARLY_RAISERS.includes(s)),
      );
  }
}

/**
 * The hand classes that may appear in `seat`'s re-raise spot, in HAND_CLASSES order: those whose action is raise
 * in the spot of the learner's earlier raise — the seat's unopened spot, or BB limpers for the BB.
 */
export function reRaiseHands(seat: Seat, chart: Chart = FULL_RING_CHART): readonly HandClass[] {
  const source = seat === 'BB' ? 'limpers' : 'unopened';
  return HAND_CLASSES.filter((hand) => chartCell(chart, seat, source, hand).action === 'raise');
}

/**
 * spot = pick(spots), hand = pick(reRaiseHands(spot.seat)) for re-raise spots else pick(HAND_CLASSES),
 * cards = dealBasicCard(random, hand).cards, prior = priorActionFor(spot, random).
 */
export function dealAdvancedCard(
  random: Random,
  spots: readonly SpotId[] = UNOPENED_SPOTS,
): DealtAdvancedCard {
  const spot = random.pick(spots);
  const hand = random.pick(spot.situation === 're-raise' ? reRaiseHands(spot.seat) : HAND_CLASSES);
  const { cards } = dealBasicCard(random, hand);
  return { spot, hand, cards, prior: priorActionFor(spot, random) };
}
