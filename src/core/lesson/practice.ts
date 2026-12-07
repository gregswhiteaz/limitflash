import type { HandClass } from '../chart/hand-class';
import { BASIC_CARD_SET, dealBasicCard, type BasicCard } from '../deal/basic-deal';
import type { Random } from '../random/random';
import type { Lesson } from './lesson';

/** Practice cards per lesson (REQ-012.3). */
export const PRACTICE_CARD_COUNT = 5;

/** True when the lesson's practice is Basic cards: lesson 1 only (REQ-012.3). */
export function hasBasicPractice(lesson: Lesson): boolean {
  return lesson.number === 1;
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
