import { DATASETS } from '../config/datasets';
import {
  STATUS_LABEL,
  type ComparisonMode,
  type DatasetSample,
  type ElevationDataset,
  type LonLat,
  type ServiceHealth,
} from '../types';
import { assessNumericComparison, toUsSurveyFeet } from '../utils/compatibility';
import { formatElevation, formatLonLat, unitsLabel, verticalLabel } from '../utils/format';

interface Props {
  selected: LonLat | null;
  samples: DatasetSample[] | null;
  sampling: boolean;
  mode: ComparisonMode;
  modern: ElevationDataset;
  historical: ElevationDataset;
  health: Record<string, ServiceHealth>;
  layerErrors: Record<string, string>;
  onRetry(sourceId: string): void;
  onCopyCoordinates(): void;
  onCopyResults(): void;
  onCopySources(): void;
  onClear(): void;
}

function sampleText(sample: DatasetSample | undefined, dataset: ElevationDataset): string {
  if (!sample) return 'Not sampled';
  switch (sample.summary) {
    case 'value':
      return formatElevation(sample.value as number, dataset.vertical.units);
    case 'outside':
      return 'Outside survey coverage';
    case 'nodata':
      return 'No data at this point';
    default:
      return `Service error: ${sample.message ?? 'unknown'}`;
  }
}

function DatasetDetails({ dataset, health, layerErrors, onRetry }: { dataset: ElevationDataset; health: Props['health']; layerErrors: Props['layerErrors']; onRetry: Props['onRetry'] }) {
  return (
    <details className="dataset-details">
      <summary>
        {dataset.displayName} <span className="badge">{STATUS_LABEL[dataset.status]}</span>
      </summary>
      <p>{dataset.description}</p>
      <dl>
        <dt>Survey dates (data collection)</dt>
        <dd>{dataset.surveyLabel}</dd>
        {dataset.publicationDate && (
          <>
            <dt>Service publication date</dt>
            <dd>
              {dataset.publicationDate}. {dataset.publicationNote}
            </dd>
          </>
        )}
        <dt>Source organization</dt>
        <dd>{dataset.sourceOrganization}</dd>
        <dt>Coverage</dt>
        <dd>{dataset.geographicCoverage}</dd>
        <dt>Horizontal reference</dt>
        <dd>
          {dataset.horizontalReference}
          {dataset.referenceEpoch ? `. Epoch: ${dataset.referenceEpoch}` : ''}
        </dd>
        <dt>Vertical reference</dt>
        <dd>{verticalLabel(dataset)}</dd>
        <dt>Elevation units</dt>
        <dd>
          {unitsLabel(dataset.vertical.units)}
          {dataset.vertical.unitsNote ? `. ${dataset.vertical.unitsNote}` : ''}
        </dd>
        <dt>Grid spacing</dt>
        <dd>{dataset.gridResolution}</dd>
        <dt>Surface</dt>
        <dd>
          {dataset.surfaceType}. Hydroflattened: {dataset.hydroflattened}.
        </dd>
        <dt>Attribution</dt>
        <dd>{dataset.attribution}</dd>
      </dl>
      <h4>Known limitations</h4>
      <ul>
        {dataset.knownLimitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h4>Services</h4>
      <ul className="service-list">
        {dataset.sources.map((source) => {
          const state = health[source.id];
          const layerError = layerErrors[source.id];
          return (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
              <br />
              <span className="small">{source.nativeCrsName}</span>
              <br />
              <span className="small">
                Live check:{' '}
                {!state || state.state === 'checking'
                  ? 'checking'
                  : state.state === 'ok'
                    ? `reachable${state.live?.pixelSizeX != null ? `, pixel size ${state.live.pixelSizeX}` : ''}${state.live?.wkid != null ? `, WKID ${state.live.wkid}` : ''}`
                    : `unavailable. ${state.message ?? ''}`}
              </span>
              {(layerError || state?.state === 'error') && (
                <div className="notice error">
                  {layerError ?? 'The service did not answer.'}{' '}
                  <button type="button" onClick={() => onRetry(source.id)}>
                    Retry
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function InfoPanel(props: Props) {
  const { selected, samples, sampling, mode, modern, historical } = props;
  const comparing = mode !== 'single' && modern.id !== historical.id;
  const byId = new Map((samples ?? []).map((sample) => [sample.datasetId, sample]));
  const modernSample = byId.get(modern.id);
  const historicalSample = byId.get(historical.id);
  const assessment = comparing ? assessNumericComparison(historical, modern) : null;

  let difference: number | null = null;
  if (assessment?.allowed && modernSample?.summary === 'value' && historicalSample?.summary === 'value') {
    const a = toUsSurveyFeet(historicalSample.value as number, historical.vertical.units);
    const b = toUsSurveyFeet(modernSample.value as number, modern.vertical.units);
    if (a != null && b != null) difference = b - a;
  }

  const sampled = DATASETS.filter((dataset) => byId.has(dataset.id));
  const shown = new Set(comparing ? [modern.id, historical.id] : [modern.id]);

  return (
    <div className="panel-body">
      <section>
        <h2>Selected location</h2>
        {!selected ? (
          <p>Click or tap the map to read elevation values from the surveys.</p>
        ) : (
          <>
            <p className="coords">{formatLonLat(selected)}</p>
            <div className="button-row">
              <button type="button" onClick={props.onCopyCoordinates}>
                Copy coordinates
              </button>
              <button type="button" onClick={props.onClear}>
                Clear
              </button>
            </div>
          </>
        )}
      </section>

      {selected && (
        <section aria-busy={sampling}>
          <h2>Elevation at this location</h2>
          <p className="live" role="status" aria-live="polite">
            {sampling ? 'Reading values from the government services.' : samples ? 'Values come straight from each service.' : ''}
          </p>
          {samples && (
            <div className="table-wrap">
              <table>
                <caption className="sr-only">Elevation by survey at the selected location</caption>
                <thead>
                  <tr>
                    <th scope="col">Survey</th>
                    <th scope="col">Elevation</th>
                  </tr>
                </thead>
                <tbody>
                  {sampled.map((dataset) => {
                    const sample = byId.get(dataset.id);
                    return (
                      <tr key={dataset.id} className={shown.has(dataset.id) ? 'shown' : undefined}>
                        <th scope="row">
                          {dataset.shortName}
                          {shown.has(dataset.id) ? ' (on map)' : ''}
                          <br />
                          <span className="small">
                            Surveyed {dataset.surveyLabel}
                            <br />
                            {verticalLabel(dataset)}
                          </span>
                        </th>
                        <td>
                          {sampleText(sample, dataset)}
                          {sample?.summary === 'value' && (
                            <>
                              <br />
                              <span className="small">{unitsLabel(dataset.vertical.units)}</span>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {samples && (
            <div className="button-row">
              <button type="button" onClick={props.onCopyResults}>
                Copy elevation results
              </button>
            </div>
          )}
        </section>
      )}

      {comparing && assessment && (
        <section>
          <h2>Comparison result</h2>
          <p>
            <strong>{historical.shortName}</strong> to <strong>{modern.shortName}</strong>
          </p>
          {assessment.allowed ? (
            difference != null ? (
              <p className="difference">
                Difference: {difference > 0 ? '+' : ''}
                {difference.toFixed(2)} ft ({difference > 0 ? 'higher' : difference < 0 ? 'lower' : 'no change'} in the modern survey)
              </p>
            ) : (
              <p>Select a location that both surveys cover to see the difference.</p>
            )
          ) : (
            <div className="notice">
              <strong>Difference not calculated.</strong> The two values above are each correct for their own survey. Subtracting them is not yet defensible:
              <ul>
                {assessment.blockers.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {assessment.cautions.length > 0 && (
            <>
              <h4>Data quality notes</h4>
              <ul>
                {assessment.cautions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section>
        <h2>Source datasets</h2>
        <DatasetDetails dataset={modern} health={props.health} layerErrors={props.layerErrors} onRetry={props.onRetry} />
        {comparing && <DatasetDetails dataset={historical} health={props.health} layerErrors={props.layerErrors} onRetry={props.onRetry} />}
        <div className="button-row">
          <button type="button" onClick={props.onCopySources}>
            Copy source information
          </button>
        </div>
      </section>

      <section>
        <h2>Read this first</h2>
        <ul>
          <li>These are measured ground elevations from past surveys. The terrain data does not update in real time.</li>
          <li>This tool does not predict flooding. Use official flood warnings, tsunami maps and incident command direction for decisions.</li>
          <li>A survey cannot show damage from an event that happened after the survey.</li>
        </ul>
      </section>
    </div>
  );
}
