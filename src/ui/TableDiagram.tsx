import type { JSX } from 'react';
import { SEATS, type Seat } from '../core/chart/chart';
import type { ActionKind, SeatAction } from '../core/prior-action/seat-action';
import { seatLabel } from '../core/seat/seat-group';

/** Rounds to one decimal; -0 becomes 0. */
const round1 = (n: number): number => Math.round(n * 10) / 10 || 0;

/** Centre of `seat`'s box in % of the diagram box, with `learner` at bottom centre. */
export function seatSlot(seat: Seat, learner: Seat): { left: number; top: number } {
  // k seats after the learner in acting order, placed clockwise from bottom centre (y grows downward).
  const k = (SEATS.indexOf(seat) - SEATS.indexOf(learner) + 9) % 9;
  const theta = ((90 + 40 * k) * Math.PI) / 180;
  return { left: round1(50 + 38 * Math.cos(theta)), top: round1(50 + 40 * Math.sin(theta)) };
}

const BLINDS: Partial<Record<Seat, string>> = { SB: '½ BB', BB: '1 BB' };

export const ACTION_LABELS: Readonly<Record<ActionKind, string>> = {
  fold: 'Fold',
  limp: 'Limp',
  complete: 'Complete',
  call: 'Call',
  raise: 'Raise',
  're-raise': 'Re-raise',
};

export function TableDiagram({
  learner,
  prior,
}: {
  readonly learner: Seat;
  readonly prior: readonly SeatAction[];
}): JSX.Element {
  return (
    <div className="table-diagram">
      <div className="table-felt" aria-hidden="true"></div>
      <p className="table-you">
        <span>Your seat</span> <strong data-part="your-seat">{seatLabel(learner)}</strong>
      </p>
      <ul className="table-seats" aria-label="Table">
        {SEATS.map((seat) => {
          const { left, top } = seatSlot(seat, learner);
          const blind = BLINDS[seat];
          return (
            <li
              key={seat}
              className="seat"
              data-seat={seat}
              aria-current={seat === learner ? 'true' : undefined}
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              <span>{seat}</span>
              {seat === 'BTN' && (
                <span className="dealer-button" data-part="dealer">
                  <span aria-hidden="true">D</span>
                  <span className="visually-hidden">Dealer button</span>
                </span>
              )}
              {blind !== undefined && (
                <span className="blind-chip" data-part="blind">
                  {blind}
                  <span className="visually-hidden"> posted</span>
                </span>
              )}
              {prior.map(
                (a, i) =>
                  a.seat === seat && (
                    <span key={i} className="seat-action" data-action={a.kind}>
                      {ACTION_LABELS[a.kind]}
                    </span>
                  ),
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
