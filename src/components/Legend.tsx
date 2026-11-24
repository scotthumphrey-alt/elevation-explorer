import { COLOR_STOPS, HILLSHADE_EXAGGERATION } from '../config/settings';
import { getRange } from '../map/renderers';
import type { ComparisonMode, DisplayStyle, ElevationDataset } from '../types';

interface Props {
  style: DisplayStyle;
  rangeId: string;
  mode: ComparisonMode;
  modern: ElevationDataset;
  historical: ElevationDataset;
  showCoverage: boolean;
}

export function Legend({ style, rangeId, mode, modern, historical, showCoverage }: Props) {
  const { min, max } = getRange(rangeId);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((fraction) => min + (max - min) * fraction);

  return (
    <section className="legend" aria-label="Map legend">
      <h3>Elevation legend</h3>
      {style === 'hillshade' ? (
        <p className="legend-note">
          Shaded relief with {HILLSHADE_EXAGGERATION}x vertical exaggeration. Shading shows slope, not elevation values. Click the map for a value.
        </p>
      ) : (
        <>
          <div
            className="legend-bar"
            style={{ background: `linear-gradient(to right, ${COLOR_STOPS[style].join(', ')})` }}
            role="img"
            aria-label={`Color scale from ${min} feet (low) to ${max} feet (high)`}
          />
          <div className="legend-ticks" aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick}>{Number.isInteger(tick) ? tick : tick.toFixed(1)}</span>
            ))}
          </div>
          <p className="legend-note">
            Feet, as published by each survey. Low on the left, high on the right. Ground below {min} ft or above {max} ft shows the end color.
            Every survey uses this same scale.
          </p>
        </>
      )}
      {showCoverage && (
        <ul className="legend-keys">
          <li>
            <span className="key-line key-solid" aria-hidden="true" /> Coverage outline, solid: {modern.shortName}
          </li>
          {mode !== 'single' && modern.id !== historical.id && (
            <li>
              <span className="key-line key-dash" aria-hidden="true" /> Coverage outline, dashed: {historical.shortName}
            </li>
          )}
          <li className="legend-note">No elevation color inside the map means no data at that spot.</li>
        </ul>
      )}
    </section>
  );
}
