// Test-only: one AKo (Ah Kd) Advanced card per learner seat. Never import from production code.
import { makeCard } from '../core/cards/cards';
import { SEATS, type Seat, type Situation } from '../core/chart/chart';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import type { ActionKind, SeatAction } from '../core/prior-action/seat-action';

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

export type ActionFixtureId =
  | 'CO limpers'
  | 'CO raise-and-calls'
  | 'HJ re-raise'
  | 'HJ re-raise-not-mine'
  | 'BTN unopened'
  | 'BB limpers'
  | 'HJ raise'
  | 'BB blind-defence'
  | 'SB blind-defence-early';

/** Seats from `from` up to (not including) `to`, in SEATS order, all folding. */
const folds = (from: Seat, to: Seat): SeatAction[] =>
  SEATS.slice(SEATS.indexOf(from), SEATS.indexOf(to)).map((seat) => ({ seat, kind: 'fold' }));

const act = (seat: Seat, kind: ActionKind): SeatAction => ({ seat, kind });

const card = (
  seat: Seat,
  situation: Situation,
  prior: readonly SeatAction[],
): DealtAdvancedCard => ({ spot: { seat, situation }, hand: 'AKo', cards: AH_KD, prior });

/** Prior-action fixtures for all 8 situations (TASK-5.9). Keys name the learner's seat and situation. */
export const ACTION_FIXTURES: Readonly<Record<ActionFixtureId, DealtAdvancedCard>> = {
  'CO limpers': card('CO', 'limpers', [
    ...folds('UTG', 'MP'),
    act('MP', 'limp'),
    act('LJ', 'fold'),
    act('HJ', 'limp'),
  ]),
  'CO raise-and-calls': card('CO', 'raise-and-calls', [
    act('UTG', 'raise'),
    act('UTG+1', 'fold'),
    act('MP', 'call'),
    ...folds('LJ', 'CO'),
  ]),
  'HJ re-raise': card('HJ', 're-raise', [
    ...folds('UTG', 'HJ'),
    act('HJ', 'raise'),
    act('CO', 'fold'),
    act('BTN', 're-raise'),
    act('SB', 'fold'),
    act('BB', 'fold'),
  ]),
  'HJ re-raise-not-mine': card('HJ', 're-raise-not-mine', [
    act('UTG', 'raise'),
    act('UTG+1', 'fold'),
    act('MP', 're-raise'),
    act('LJ', 'fold'),
  ]),
  'BTN unopened': unopened('BTN'),
  'BB limpers': card('BB', 'limpers', [...folds('UTG', 'SB'), act('SB', 'complete')]),
  'HJ raise': card('HJ', 'raise', [...folds('UTG', 'MP'), act('MP', 'raise'), act('LJ', 'fold')]),
  'BB blind-defence': card('BB', 'blind-defence', [
    ...folds('UTG', 'BTN'),
    act('BTN', 'raise'),
    act('SB', 'fold'),
  ]),
  'SB blind-defence-early': card('SB', 'blind-defence-early', [
    act('UTG', 'raise'),
    ...folds('UTG+1', 'SB'),
  ]),
};

export type LayoutFixtureId = 'BTN raise, three limpers' | 'BB re-raise, three limpers';

/** The longest raise line and the BB re-raise line with the most markers (TASK-5.7), for the layout sweep. */
export const LAYOUT_FIXTURES: Readonly<Record<LayoutFixtureId, DealtAdvancedCard>> = {
  'BTN raise, three limpers': card('BTN', 'raise', [
    act('UTG', 'limp'),
    act('UTG+1', 'limp'),
    act('MP', 'limp'),
    ...folds('LJ', 'CO'),
    act('CO', 'raise'),
  ]),
  'BB re-raise, three limpers': card('BB', 're-raise', [
    act('UTG', 'limp'),
    act('UTG+1', 'limp'),
    ...folds('MP', 'SB'),
    act('SB', 'complete'),
    act('BB', 'raise'),
    act('UTG', 'fold'),
    act('UTG+1', 're-raise'),
    act('SB', 'fold'),
  ]),
};

export type LessonFixtureId =
  | 'SB unopened Q8s'
  | 'BTN limpers, three limpers'
  | 'SB limpers KQo'
  | 'BTN raise-and-calls AQs'
  | 'BB re-raise JJ, three limpers'
  | 'SB blind-defence-early AKo'
  | 'SB blind-defence KQs';

const SB_UNOPENED = { seat: 'SB', situation: 'unopened' } as const;

/** Worst-case lesson practice cards for the layout sweep (TASK-3.7 A-5, A-9; TASK-3.8 A-6). */
export const LESSON_FIXTURES: Readonly<Record<LessonFixtureId, DealtAdvancedCard>> = {
  'SB unopened Q8s': {
    spot: SB_UNOPENED,
    hand: 'Q8s',
    cards: [makeCard(10, 3), makeCard(6, 3)],
    prior: priorActionFor(SB_UNOPENED),
  },
  'BTN limpers, three limpers': card('BTN', 'limpers', [
    act('UTG', 'limp'),
    act('UTG+1', 'limp'),
    ...folds('MP', 'HJ'),
    act('HJ', 'limp'),
    act('CO', 'fold'),
  ]),
  'SB limpers KQo': {
    spot: { seat: 'SB', situation: 'limpers' },
    hand: 'KQo',
    cards: [makeCard(11, 2), makeCard(10, 1)],
    prior: [act('UTG', 'limp'), act('UTG+1', 'limp'), ...folds('MP', 'BTN'), act('BTN', 'limp')],
  },
  'BTN raise-and-calls AQs': {
    spot: { seat: 'BTN', situation: 'raise-and-calls' },
    hand: 'AQs',
    cards: [makeCard(12, 2), makeCard(10, 2)],
    prior: [
      act('UTG', 'raise'),
      act('UTG+1', 'call'),
      ...folds('MP', 'HJ'),
      act('HJ', 'call'),
      act('CO', 'fold'),
    ],
  },
  'BB re-raise JJ, three limpers': {
    ...LAYOUT_FIXTURES['BB re-raise, three limpers'],
    hand: 'JJ',
    cards: [makeCard(9, 3), makeCard(9, 2)],
  },
  'SB blind-defence-early AKo': card('SB', 'blind-defence-early', [
    act('UTG', 'fold'),
    act('UTG+1', 'raise'),
    ...folds('MP', 'SB'),
  ]),
  'SB blind-defence KQs': {
    spot: { seat: 'SB', situation: 'blind-defence' },
    hand: 'KQs',
    cards: [makeCard(11, 3), makeCard(10, 3)],
    prior: [...folds('UTG', 'BTN'), act('BTN', 'raise')],
  },
};
