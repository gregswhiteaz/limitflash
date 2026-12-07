import type { Situation } from '../chart/chart';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { dealAdvancedCard, type DealtAdvancedCard } from '../deal/advanced-card';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { BASIC_CARD_SET, dealBasicCard, type BasicCard } from '../deal/basic-deal';
import type { Random } from '../random/random';
import { cardKey } from '../schedule/schedule';
import type { Lesson } from './lesson';

/** Practice cards per lesson (REQ-012.3). */
export const PRACTICE_CARD_COUNT = 5;

/** True when the lesson's practice is Basic cards: lesson 1 only (REQ-012.3). */
export function hasBasicPractice(lesson: Lesson): boolean {
  return lesson.number === 1;
}

/** Situations each lesson's Advanced practice deals from, by lesson number (REQ-012.3). */
export const LESSON_PRACTICE_SITUATIONS: Readonly<Partial<Record<number, readonly Situation[]>>> = {
  2: ['unopened'],
  3: ['unopened'],
  4: ['limpers'],
  5: ['raise', 'raise-and-calls'],
  6: ['re-raise', 're-raise-not-mine'],
  7: ['blind-defence-early', 'blind-defence'],
};

/** The lesson's Advanced practice situations; undefined when it has none. */
export function practiceSituations(lesson: Lesson): readonly Situation[] | undefined {
  return LESSON_PRACTICE_SITUATIONS[lesson.number];
}

/** True when the lesson ends with practice cards: Basic (lesson 1) or Advanced (a scope above). */
export function hasPractice(lesson: Lesson): boolean {
  return hasBasicPractice(lesson) || practiceSituations(lesson) !== undefined;
}

/** PRACTICE_CARD_COUNT Advanced cards: each dealAdvancedCard(random, spots), spots = DRILLABLE_SPOTS in
 *  `situations` (levels ignored), redrawn while its cardKey was already dealt. RangeError('No drillable spot
 *  to deal') when spots.length * 169 < PRACTICE_CARD_COUNT. */
export function dealAdvancedPractice(
  random: Random,
  situations: readonly Situation[],
): DealtAdvancedCard[] {
  const spots = DRILLABLE_SPOTS.filter((spot) => situations.includes(spot.situation));
  if (spots.length * HAND_CLASSES.length < PRACTICE_CARD_COUNT) {
    throw new RangeError('No drillable spot to deal');
  }
  const keys = new Set<string>();
  const cards: DealtAdvancedCard[] = [];
  while (cards.length < PRACTICE_CARD_COUNT) {
    const card = dealAdvancedCard(random, spots);
    const key = cardKey(card.hand, card.spot);
    if (keys.has(key)) continue;
    keys.add(key);
    cards.push(card);
  }
  return cards;
}

/** PRACTICE_CARD_COUNT Basic cards from BASIC_CARD_SET with no hand class repeated, drawn from `random`
 *  (partial Fisher–Yates on a copy, so every 5-class sequence is equally likely). */
export function dealBasicPractice(random: Random): BasicCard[] {
  const pool = [...BASIC_CARD_SET];
  const cards: BasicCard[] = [];
  for (let i = 0; i < PRACTICE_CARD_COUNT; i++) {
    const j = i + random.int(pool.length - i);
    [pool[i], pool[j]] = [pool[j] as HandClass, pool[i] as HandClass];
    cards.push(dealBasicCard(random, pool[i] as HandClass));
  }
  return cards;
}
