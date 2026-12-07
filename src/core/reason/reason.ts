import type { ChartCell, Situation, SpotId } from '../chart/chart';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { answerFor } from '../answer/answer';
import { seatLabel } from '../seat/seat-group';
import { TIER_DEFINITIONS, TIER_NAMES, tierOf } from '../tier/tier';

const ECHO_CHARS = 20;

const RANK_WORDS: Readonly<Record<string, { readonly one: string; readonly many: string }>> = {
  '2': { one: 'two', many: 'twos' },
  '3': { one: 'three', many: 'threes' },
  '4': { one: 'four', many: 'fours' },
  '5': { one: 'five', many: 'fives' },
  '6': { one: 'six', many: 'sixes' },
  '7': { one: 'seven', many: 'sevens' },
  '8': { one: 'eight', many: 'eights' },
  '9': { one: 'nine', many: 'nines' },
  T: { one: 'ten', many: 'tens' },
  J: { one: 'jack', many: 'jacks' },
  Q: { one: 'queen', many: 'queens' },
  K: { one: 'king', many: 'kings' },
  A: { one: 'ace', many: 'aces' },
};

const KNOWN_HANDS: ReadonlySet<HandClass> = new Set(HAND_CLASSES);

/** Situation phrases with the seat label in place (TASK-6.3 D-2). */
const CONTEXTS: Readonly<Record<Situation, (seat: string) => string>> = {
  unopened: (seat) => `Unopened pot in ${seat}`,
  limpers: (seat) => `Facing limpers in ${seat}`,
  raise: (seat) => `Facing a raise in ${seat}`,
  'raise-and-calls': (seat) => `Facing a raise and callers in ${seat}`,
  're-raise': (seat) => `Facing a re-raise of your raise in ${seat}`,
  're-raise-not-mine': (seat) => `Facing a raise and a re-raise in ${seat}`,
  'blind-defence-early': (seat) => `Defending ${seat} against a raise from UTG to LJ`,
  'blind-defence': (seat) => `Defending ${seat} against a raise from HJ or later`,
};

/** The raise verb per situation (TASK-6.3 D-3): a first raise, a re-raise, or the cap. */
const RAISE_WORDS: Readonly<Record<Situation, string>> = {
  unopened: 'raise',
  limpers: 'raise',
  raise: 're-raise',
  'raise-and-calls': 're-raise',
  'blind-defence-early': 're-raise',
  'blind-defence': 're-raise',
  're-raise': 'cap',
  're-raise-not-mine': 'cap',
};

function rankWords(rank: string): { readonly one: string; readonly many: string } {
  return RANK_WORDS[rank] as { readonly one: string; readonly many: string };
}

/** "ace-king suited", "seven-two offsuit", "a pair of sevens". Throws RangeError('Unknown hand class <hand>'). */
export function handWords(hand: HandClass): string {
  if (!KNOWN_HANDS.has(hand)) {
    const shown = hand.length <= ECHO_CHARS ? hand : `${hand.slice(0, ECHO_CHARS)}...`;
    throw new RangeError(`Unknown hand class ${shown}`);
  }
  const high = rankWords(hand.charAt(0));
  if (hand.length === 2) return `a pair of ${high.many}`;
  const low = rankWords(hand.charAt(1));
  return `${high.one}-${low.one} ${hand.charAt(2) === 's' ? 'suited' : 'offsuit'}`;
}

/**
 * One sentence: "<context>, <action clause>." (TASK-6.3 D-2, D-3), e.g.
 * "Facing a raise in HJ (Middle), re-raise with ace-king suited."
 * Only the cell's main action is named; borderline and alternative are ignored.
 * Throws RangeError('Unknown hand class <hand>') (hand echoed, cut to 20 chars + '...').
 */
export function advancedReason(spot: SpotId, hand: HandClass, cell: ChartCell): string {
  const words = handWords(hand);
  const answer = answerFor(spot, cell.action);
  const smallBlindCall =
    spot.seat === 'SB' && (spot.situation === 'unopened' || spot.situation === 'limpers');
  let clause: string;
  if (answer === 'fold') clause = `fold ${words}`;
  else if (answer === 'check') clause = `check with ${words}`;
  else if (answer === 'call') clause = `${smallBlindCall ? 'complete' : 'call'} with ${words}`;
  else clause = `${RAISE_WORDS[spot.situation]} with ${words}`;
  return `${CONTEXTS[spot.situation](seatLabel(spot.seat))}, ${clause}.`;
}

/**
 * One sentence "<Tier>: <definition>." for the hand's chart tier (REQ-022.2, REQ-004.8), e.g.
 * "Strong: opens from under the gun.". The tier is tierOf(hand), never the learner's pick.
 * Throws RangeError('Unknown hand class <hand>') (via tierOf).
 */
export function basicReason(hand: HandClass): string {
  const tier = tierOf(hand);
  return `${TIER_NAMES[tier]}: ${TIER_DEFINITIONS[tier]}.`;
}
