import {
  chartCell,
  parseChart,
  type Chart,
  type ChartCell,
  type Seat,
  type Situation,
} from './chart';
import raw from './full-ring.json' with { type: 'json' };
import manifest from './full-ring.manifest.json' with { type: 'json' };
import type { HandClass } from './hand-class';

/** The bundled full-ring chart, parsed once at module load. */
export const FULL_RING_CHART: Chart = parseChart(raw);

/** The bundled chart's version, from full-ring.manifest.json; every answer record names it. */
export const FULL_RING_CHART_VERSION: number = manifest.version;

/** The bundled chart's cell for `hand` in the (seat, situation) spot. Throws RangeError like `chartCell`. */
export function readCell(seat: Seat, situation: Situation, hand: HandClass): ChartCell {
  return chartCell(FULL_RING_CHART, seat, situation, hand);
}
