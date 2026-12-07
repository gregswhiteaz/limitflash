import { useState, type JSX } from 'react';
import { SEATS, type SpotId } from '../core/chart/chart';
import { FIRST_CHART_SPOT, situationsFor, switchSeat } from '../core/chart/chart-grid';
import { seatLabel } from '../core/seat/seat-group';
import { ChartGrid } from './ChartGrid';

/** Chart screen (REQ-029): pick a seat and one of its drillable situations, see the spot's grid. */
export function Chart(): JSX.Element {
  const [spot, setSpot] = useState<SpotId>(FIRST_CHART_SPOT);
  const situations = situationsFor(spot.seat);
  return (
    <>
      <h1>Chart</h1>
      <div className="chart-picker">
        <label>
          Seat
          <select
            value={spot.seat}
            onChange={(e) => {
              const seat = SEATS.find((s) => s === e.target.value);
              if (seat) setSpot(switchSeat(spot, seat));
            }}
          >
            {SEATS.map((seat) => (
              <option key={seat} value={seat}>
                {seatLabel(seat)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Situation
          <select
            value={spot.situation}
            onChange={(e) => {
              const situation = situations.find((s) => s === e.target.value);
              if (situation) setSpot({ seat: spot.seat, situation });
            }}
          >
            {situations.map((situation) => (
              <option key={situation} value={situation}>
                {situation}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="chart-legend">R Raise · C Call · F Fold · K Check · * another action also OK</p>
      <ChartGrid spot={spot} />
    </>
  );
}
