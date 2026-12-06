import type { Seat } from '../chart/chart';

/** A seat group (REQ-003.1). */
export type SeatGroup = 'early' | 'middle' | 'late' | 'blinds';

/** The four groups in display order: Early, Middle, Late, Blinds. */
export const SEAT_GROUPS: readonly SeatGroup[] = ['early', 'middle', 'late', 'blinds'];

export const SEAT_GROUP_NAMES: Readonly<Record<SeatGroup, string>> = {
  early: 'Early',
  middle: 'Middle',
  late: 'Late',
  blinds: 'Blinds',
};

const GROUP_OF: Readonly<Record<Seat, SeatGroup>> = {
  UTG: 'early',
  'UTG+1': 'early',
  MP: 'middle',
  LJ: 'middle',
  HJ: 'middle',
  CO: 'late',
  BTN: 'late',
  SB: 'blinds',
  BB: 'blinds',
};

/** The one group a seat belongs to (REQ-003.1). */
export function seatGroupOf(seat: Seat): SeatGroup {
  return GROUP_OF[seat];
}

/** "<seat> (<group>)", e.g. "UTG+1 (Early)" (REQ-003.2). */
export function seatLabel(seat: Seat): string {
  return `${seat} (${SEAT_GROUP_NAMES[seatGroupOf(seat)]})`;
}
