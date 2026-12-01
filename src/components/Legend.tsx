import { COLOR_STOPS, HILLSHADE_EXAGGERATION } from '../config/settings';
import { BAY_FLOOR, metersToFeet } from '../config/supportLayers';
import { getRange } from '../map/renderers';
import type { ComparisonMode, DisplayStyle, ElevationDataset } from '../types';

interface Props {
  style: DisplayStyle;
  rangeId: string;
  mode: ComparisonMode;
  modern: ElevationDataset;
  historical: ElevationDataset;
  showCoverage: boolean;
  showBayFloor: boolean;
  showStations: boolean;
}

function ticksFor(min: number, max: number): string[] {
  return [0, 0.25, 0.5, 0.75, 1].map((fraction) => {
    const value = min + (max - min) * fraction;
    return Number.isInteger(value) ? String(value) : value.toFixed(0);
  });
}

export function Legend({ style, rangeId, mode, modern, historical, showCoverage, showBayFloor, showStations }: Props) {
  const { min, max } = getRange(rangeId);
  const bayMin = Math.round(metersToFeet(BAY_FLOOR.rangeMin));
  const bayMax = Math.round(metersToFeet(BAY_FLOOR.rangeMax));

  return (
    <section className="legend" aria-label="Map legend">
      <h3>Land elevation, feet</h3>
      {style === 'hillshade' ? (
        <p className="legend-note">Shaded relief, {HILLSHADE_EXAGGERATION}x exaggeration. Click the map for a value.</p>
      ) : (
        <>
          <div
            className="legend-bar"
            style={{ background: `linear-gradient(to right, ${COLOR_STOPS[style].join(', ')})` }}
            role="img"
            aria-label={`Color scale from ${min} feet on the left to ${max} feet on the right. Every survey uses this scale.`}
          />
          <div className="legend-ticks" aria-hidden="true">
            {ticksFor(min, max).map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
        </>
      )}
      {showBayFloor && (
        <>
          <h3>Bay floor, feet (NOAA)</h3>
          <div
            className="legend-bar"
            style={{ background: `linear-gradient(to right, ${BAY_FLOOR.colorStops.join(', ')})` }}
            role="img"
            aria-label={`Bay floor color scale from ${bayMin} feet on the left to ${bayMax} feet on the right`}
          />
          <div className="legend-ticks" aria-hidden="true">
            {ticksFor(bayMin, bayMax).map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
        </>
      )}
      {showStations && (
        <ul className="legend-keys">
          <li>
            <span className="key-marker key-circle" aria-hidden="true" /> Water level station
          </li>
          <li>
            <span className="key-marker key-diamond" aria-hidden="true" /> Current meter
          </li>
          <li>
            <span className="key-marker key-triangle" aria-hidden="true" /> Bridge air gap
          </li>
          <li>
            <span className="key-marker key-square" aria-hidden="true" /> Weather or visibility only
          </li>
        </ul>
      )}
      {showCoverage && (
        <ul className="legend-keys">
          <li>
            <span className="key-line key-solid" aria-hidden="true" /> {modern.shortName} coverage
          </li>
          {mode !== 'single' && modern.id !== historical.id && (
            <li>
              <span className="key-line key-dash" aria-hidden="true" /> {historical.shortName} coverage
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
