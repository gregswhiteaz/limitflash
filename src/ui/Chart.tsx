import { useState, type JSX } from 'react';
import { ANSWER_NAMES } from '../core/answer/answer';
import { SEATS, spotJustification, type SpotId } from '../core/chart/chart';
import { cellDetails, FIRST_CHART_SPOT, situationsFor, switchSeat } from '../core/chart/chart-grid';
import { FULL_RING_CHART } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { TIER_DEFINITIONS, TIER_NAMES, TIERS, tierNumber } from '../core/tier/tier';
import { seatLabel } from '../core/seat/seat-group';
import { ChartGrid } from './ChartGrid';
import { TierGrid } from './TierGrid';

/** The details panel for the selected hand in `spot`, or the placeholder (REQ-029.3). */
function CellDetailsPanel({ spot, hand }: { spot: SpotId; hand: HandClass | null }): JSX.Element {
  const details = hand === null ? null : cellDetails(FULL_RING_CHART, spot, hand);
  return (
    <section className="chart-details" aria-label="Cell details" aria-live="polite">
      {details === null ? (
        <p>Tap a cell to see its details.</p>
      ) : (
        <dl>
          <dt>Hand</dt>
          <dd>{details.hand}</dd>
          <dt>Action</dt>
          <dd>{ANSWER_NAMES[details.answer]}</dd>
          <dt>Also OK</dt>
          <dd>{details.alternative === null ? 'None' : ANSWER_NAMES[details.alternative]}</dd>
          <dt>Tier</dt>
          <dd>{TIER_NAMES[details.tier]}</dd>
        </dl>
      )}
    </section>
  );
}

/**
 * Chart screen (REQ-029): pick a seat and one of its drillable situations, see the spot's grid, and select a cell
 * to see its details. The selected hand is kept when the spot changes. The spot's justification shows under the grid
 * (REQ-029.4). The Tiers toggle swaps in the grid of all 169 hands by Basic tier (REQ-029.5); picking a seat or
 * situation returns to the spot grid.
 */
export function Chart(): JSX.Element {
  const [spot, setSpot] = useState<SpotId>(FIRST_CHART_SPOT);
  const [selected, setSelected] = useState<HandClass | null>(null);
  const [view, setView] = useState<'spot' | 'tiers'>('spot');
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
              if (seat) {
                setSpot(switchSeat(spot, seat));
                setView('spot');
              }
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
              if (situation) {
                setSpot({ seat: spot.seat, situation });
                setView('spot');
              }
            }}
          >
            {situations.map((situation) => (
              <option key={situation} value={situation}>
                {situation}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="chart-view-toggle"
          aria-pressed={view === 'tiers'}
          onClick={() => setView(view === 'tiers' ? 'spot' : 'tiers')}
        >
          Tiers
        </button>
      </div>
      {view === 'tiers' ? (
        <>
          <ul className="tier-legend" aria-label="Tier legend">
            {TIERS.map((tier) => (
              <li key={tier}>
                <span className="tier-swatch" data-tier={tier} aria-hidden="true" />
                {`${tierNumber(tier)} ${TIER_NAMES[tier]}: ${TIER_DEFINITIONS[tier]}`}
              </li>
            ))}
          </ul>
          <TierGrid />
        </>
      ) : (
        <>
          <p className="chart-legend">
            R Raise · C Call · F Fold · K Check · * another action also OK
          </p>
          <CellDetailsPanel spot={spot} hand={selected} />
          {/* Keyed by spot so the grid's tab stop starts over (at the selected hand, else AA) on every spot. */}
          <ChartGrid
            key={`${spot.seat} ${spot.situation}`}
            spot={spot}
            selected={selected ?? undefined}
            onSelect={setSelected}
          />
          <section className="chart-justification" aria-labelledby="chart-justification-heading">
            <h2 id="chart-justification-heading">Why this range</h2>
            <p>{spotJustification(FULL_RING_CHART, spot)}</p>
          </section>
        </>
      )}
    </>
  );
}
