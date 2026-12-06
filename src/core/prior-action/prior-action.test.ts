import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SEATS, SITUATIONS, type Seat, type Situation } from '../chart/chart';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { classifyPriorAction, type PriorAction, type PriorActionType } from './prior-action';

const TYPES: readonly string[] = ['fold', 'call', 'raise'];

/** 'UTG:raise UTG+1:fold' → [{ seat: 'UTG', type: 'raise' }, { seat: 'UTG+1', type: 'fold' }]; '' or '-' → []. */
function actionsOf(tokens: string, where = tokens): PriorAction[] {
  if (tokens === '' || tokens === '-') return [];
  return tokens.split(' ').map((token) => {
    const [seat = '', type = ''] = token.split(':');
    if (!SEATS.includes(seat as Seat) || !TYPES.includes(type)) {
      throw new Error(`${where}: bad token ${token}`);
    }
    return { seat: seat as Seat, type: type as PriorActionType };
  });
}

const check = (learner: Seat, tokens: string, expected: Situation) =>
  expect(classifyPriorAction(actionsOf(tokens), learner), `${learner} ${tokens}`).toBe(expected);

it('every seat before the CO folded reads unopened and an MP limp reads limpers', () => {
  check('CO', 'UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold', 'unopened');
  check('CO', 'UTG:fold UTG+1:fold MP:call LJ:fold HJ:fold', 'limpers');
});

it('the SB completing after UTG to BTN folded reads limpers for the BB', () => {
  check('BB', 'UTG:fold UTG+1:fold MP:fold LJ:fold HJ:fold CO:fold BTN:fold SB:call', 'limpers');
});

it('a single raise reads raise, raise-and-calls after a call, and raise after a limp then a raise', () => {
  check('CO', 'UTG:raise UTG+1:fold MP:fold LJ:fold HJ:fold', 'raise');
  check('CO', 'UTG:raise UTG+1:fold MP:call LJ:fold HJ:fold', 'raise-and-calls');
  check('CO', 'UTG:call UTG+1:fold MP:raise LJ:fold HJ:fold', 'raise');
});

it('the HJ re-raised by the BTN reads re-raise and a raise and re-raise before the HJ reads re-raise-not-mine', () => {
  check(
    'HJ',
    'UTG:fold UTG+1:fold MP:fold LJ:fold HJ:raise CO:fold BTN:raise SB:fold BB:fold',
    're-raise',
  );
  check('HJ', 'UTG:raise UTG+1:fold MP:raise LJ:fold', 're-raise-not-mine');
});

it('a single raise into the SB or BB reads blind-defence-early from UTG to LJ and blind-defence from HJ to SB', () => {
  const cases: [Seat, Seat, Situation][] = [];
  for (const learner of ['SB', 'BB'] as const) {
    const before = SEATS.slice(0, SEATS.indexOf(learner));
    for (const raiser of before) {
      const early = ['UTG', 'UTG+1', 'MP', 'LJ'].includes(raiser);
      cases.push([learner, raiser, early ? 'blind-defence-early' : 'blind-defence']);
    }
  }
  expect(cases).toHaveLength(15);
  for (const [learner, raiser, expected] of cases) {
    const before = SEATS.slice(0, SEATS.indexOf(learner));
    const tokens = before.map((s) => `${s}:${s === raiser ? 'raise' : 'fold'}`).join(' ');
    check(learner, tokens, expected);
  }
});

it("all 66 rows of the TLH-labelled parity fixture classify to TLH's situation and cover all 8 situations and 47 drillable spots", () => {
  const [header, ...rows] = readFileSync(new URL('./situation-parity.tsv', import.meta.url), 'utf8')
    .split('\n')
    .slice(0, -1);
  expect(header).toBe('learner\tactions\tsituation');
  expect(rows).toHaveLength(66);

  const seen = new Set<string>();
  rows.forEach((row, i) => {
    const where = `line ${i + 2}`;
    const [learner = '', tokens = '', situation = ''] = row.split('\t');
    expect(SEATS, where).toContain(learner);
    expect(SITUATIONS, where).toContain(situation);
    const actions = actionsOf(tokens, where);
    expect(classifyPriorAction(actions, learner as Seat), `${where}: ${row}`).toBe(situation);
    seen.add(`${learner} ${situation}`);
  });

  expect(new Set(rows.map((r) => r.split('\t')[2]))).toEqual(new Set(SITUATIONS));
  expect(DRILLABLE_SPOTS).toHaveLength(47);
  for (const { seat, situation } of DRILLABLE_SPOTS) {
    expect(seen.has(`${seat} ${situation}`), `${seat} ${situation}`).toBe(true);
  }
});
