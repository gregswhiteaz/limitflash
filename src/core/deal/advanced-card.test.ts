import { expect, it } from 'vitest';
import { cardRank, cardSuit, RANK_CHARS } from '../cards/cards';
import { SEATS, type SpotId } from '../chart/chart';
import { HAND_CLASSES } from '../chart/hand-class';
import { LEVEL_SITUATIONS } from '../level/level';
import { classifyPriorAction } from '../prior-action/prior-action';
import { toClassifierActions } from '../prior-action/seat-action';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor, UNOPENED_SPOTS } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { dealBasicCard } from './basic-deal';

const DEALS = 10_000;
const UNOPENED_SEATS = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB'];
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const foldsBefore = (spot: SpotId) =>
  SEATS.slice(0, SEATS.indexOf(spot.seat)).map((seat) => ({ seat, kind: 'fold' }));

it('10,000 unopened Advanced cards have every seat before the learner folding and nothing else', () => {
  const random = createRandom(1);
  const unopened = new Set(UNOPENED_SPOTS.map(key));
  const seen = new Set<string>();
  for (let i = 0; i < DEALS; i++) {
    const card = dealAdvancedCard(random);
    const name = `card ${i} ${key(card.spot)}`;
    expect(unopened.has(key(card.spot)), name).toBe(true);
    seen.add(key(card.spot));
    const learnerIndex = SEATS.indexOf(card.spot.seat);
    expect(card.prior, name).toEqual(foldsBefore(card.spot));
    expect(
      card.prior.every((a) => a.kind === 'fold' && SEATS.indexOf(a.seat) < learnerIndex),
      name,
    ).toBe(true);
    expect(new Set(card.prior.map((a) => a.seat)).size, name).toBe(card.prior.length);
  }
  expect([...seen].sort()).toEqual(UNOPENED_SEATS.map((seat) => `${seat} unopened`).sort());

  for (const spot of UNOPENED_SPOTS) {
    expect(priorActionFor(spot), key(spot)).toEqual(foldsBefore(spot));
  }
  expect(priorActionFor({ seat: 'UTG', situation: 'unopened' })).toEqual([]);
  expect(priorActionFor({ seat: 'SB', situation: 'unopened' })).toEqual(
    ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN'].map((seat) => ({ seat, kind: 'fold' })),
  );
});

it('the classifier returns unopened for the prior action of 10,000 dealt cards', () => {
  const random = createRandom(2);
  for (let i = 0; i < DEALS; i++) {
    const card = dealAdvancedCard(random);
    const situation = classifyPriorAction(toClassifierActions(card.prior), card.spot.seat);
    expect(situation, `card ${i} ${key(card.spot)}`).toBe('unopened');
    expect(situation, `card ${i} ${key(card.spot)}`).toBe(card.spot.situation);
  }
});

it('10,000 dealt Advanced cards follow the hand class and suit rules and use every suit', () => {
  const random = createRandom(3);
  const firstSuits = new Set<number>();
  const secondSuits = new Set<number>();
  const hands = new Set<string>();
  for (let i = 0; i < DEALS; i++) {
    const { hand, cards } = dealAdvancedCard(random);
    const [first, second] = cards;
    const name = `card ${i} ${hand}`;
    expect(first, name).not.toBe(second);
    expect(RANK_CHARS.charAt(cardRank(first)), name).toBe(hand.charAt(0));
    expect(RANK_CHARS.charAt(cardRank(second)), name).toBe(hand.charAt(1));
    if (hand.endsWith('s')) {
      expect(cardSuit(first), name).toBe(cardSuit(second));
    } else {
      expect(cardSuit(first), name).not.toBe(cardSuit(second));
    }
    firstSuits.add(cardSuit(first));
    secondSuits.add(cardSuit(second));
    hands.add(hand);
  }
  expect(firstSuits.size).toBe(4);
  expect(secondSuits.size).toBe(4);
  expect(hands.size).toBe(169);
});

it('dealAdvancedCard draws the spot, the hand class and the suits from one stream in that order', () => {
  const a = createRandom(5);
  const b = createRandom(5);
  for (let i = 0; i < 200; i++) {
    const card = dealAdvancedCard(a);
    const spot = b.pick(UNOPENED_SPOTS);
    const hand = b.pick(HAND_CLASSES);
    const { cards } = dealBasicCard(b, hand);
    expect({ spot: card.spot, hand: card.hand, cards: card.cards }, `card ${i}`).toEqual({
      spot,
      hand,
      cards,
    });
    expect(card.prior, `card ${i}`).toEqual(priorActionFor(spot));
  }

  const sequence = (seed: number) => {
    const random = createRandom(seed);
    return Array.from({ length: 50 }, () => dealAdvancedCard(random));
  };
  expect(sequence(11)).toEqual(sequence(11));

  const btn: SpotId[] = [{ seat: 'BTN', situation: 'unopened' }];
  const random = createRandom(6);
  for (let i = 0; i < 50; i++) {
    expect(dealAdvancedCard(random, btn).spot).toEqual(btn[0]);
  }
});

it('UNOPENED_SPOTS are the eight level-1 drillable spots, UTG to BTN and SB', () => {
  const level1 = LEVEL_SITUATIONS[1];
  expect(UNOPENED_SPOTS).toEqual(DRILLABLE_SPOTS.filter((s) => level1.includes(s.situation)));
  expect(UNOPENED_SPOTS).toEqual(UNOPENED_SEATS.map((seat) => ({ seat, situation: 'unopened' })));
  expect(UNOPENED_SPOTS.some((s) => s.seat === 'BB')).toBe(false);
});

it('priorActionFor rejects a non-drillable spot, a missing random source and an empty spot list', () => {
  expect(() => priorActionFor({ seat: 'BB', situation: 'unopened' })).toThrow(
    new RangeError('Not a drillable spot: BB unopened'),
  );
  expect(() => priorActionFor({ seat: 'BB', situation: 'blind-defence' })).toThrow(
    new RangeError('A random source is needed for BB blind-defence'),
  );
  expect(() => dealAdvancedCard(createRandom(1), [])).toThrow(
    new RangeError('pick needs a non-empty list'),
  );
});
