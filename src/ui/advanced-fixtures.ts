// Test-only: one AKo (Ah Kd) Advanced card per learner seat. Never import from production code.
import { makeCard } from '../core/cards/cards';
import { SEATS, type Seat } from '../core/chart/chart';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';

const AH_KD = [makeCard(12, 2), makeCard(11, 1)] as const;

const unopened = (seat: Seat): DealtAdvancedCard => {
  const spot = { seat, situation: 'unopened' } as const;
  return { spot, hand: 'AKo', cards: AH_KD, prior: priorActionFor(spot) };
};

/** UTG … SB unopened; BB faces one limper (MP limps, everyone else folds). */
export const ADVANCED_FIXTURES: Readonly<Record<Seat, DealtAdvancedCard>> = {
  UTG: unopened('UTG'),
  'UTG+1': unopened('UTG+1'),
  MP: unopened('MP'),
  LJ: unopened('LJ'),
  HJ: unopened('HJ'),
  CO: unopened('CO'),
  BTN: unopened('BTN'),
  SB: unopened('SB'),
  BB: {
    spot: { seat: 'BB', situation: 'limpers' },
    hand: 'AKo',
    cards: AH_KD,
    prior: SEATS.slice(0, 8).map((seat) => ({ seat, kind: seat === 'MP' ? 'limp' : 'fold' })),
  },
};
