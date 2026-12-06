import { useEffect, useState } from 'react';
import { DATASETS } from '../config/datasets';
import { STATION_KINDS, stationPageUrl } from '../config/liveStations';
import { BAY_FLOOR } from '../config/supportLayers';
import { formatObservationTime, type LiveStation, type StationReading } from '../services/coops';
import {
  STATUS_LABEL,
  type ComparisonMode,
  type DatasetSample,
  type ElevationDataset,
  type LonLat,
  type NoaaSample,
  type ServiceHealth,
} from '../types';
import { assessNumericComparison, toUsSurveyFeet } from '../utils/compatibility';
import { formatBayFloor, formatElevation, formatLonLat, noaaLabel, noaaSourceLine, unitsLabel, verticalLabel } from '../utils/format';
import { Accordion } from './ControlPanel';

interface Props {
  selected: LonLat | null;
  samples: DatasetSample[] | null;
  sampling: boolean;
  /** Clock time the current reading started, in milliseconds. */
  sampleStarted: number;
  showBayFloor: boolean;
  bayFloorSample: NoaaSample | 'pending' | null;
  station: LiveStation | null;
  stationReadings: StationReading[] | 'loading' | null;
  onStationRefresh(): void;
  onStationClose(): void;
  mode: ComparisonMode;
  modern: ElevationDataset;
  historical: ElevationDataset;
  health: Record<string, ServiceHealth>;
  layerErrors: Record<string, string>;
  onRetry(sourceId: string): void;
  onResample(): void;
  onCopyCoordinates(): void;
  onCopyResults(): void;
  onCopySources(): void;
  onClear(): void;
}

/** Counts seconds while a reading is in progress, so the user can see it is working. */
function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <>{Math.max(0, Math.round((now - since) / 1000))} s</>;
}

function sampleText(sample: DatasetSample | undefined, dataset: ElevationDataset): string {
  if (!sample) return 'Not read';
  switch (sample.summary) {
    case 'pending':
      return 'Reading';
    case 'value':
      return formatElevation(sample.value as number, dataset.vertical.units);
    case 'outside':
      return 'Not covered';
    case 'nodata':
      return 'No data';
    default:
      return 'No answer';
  }
}

function DatasetDetails({ dataset, health, layerErrors, onRetry }: { dataset: ElevationDataset; health: Props['health']; layerErrors: Props['layerErrors']; onRetry: Props['onRetry'] }) {
  return (
    <details className="dataset-details">
      <summary>
        {dataset.displayName} <span className="badge">{STATUS_LABEL[dataset.status]}</span>
      </summary>
      <dl>
        <dt>Data collected</dt>
        <dd>{dataset.surveyLabel}</dd>
        {dataset.publicationDate && (
          <>
            <dt>Service published</dt>
            <dd>{dataset.publicationDate}. Not a survey date.</dd>
          </>
        )}
        <dt>Source</dt>
        <dd>{dataset.sourceOrganization}</dd>
        <dt>Coverage</dt>
        <dd>{dataset.geographicCoverage}</dd>
        <dt>Height reference</dt>
        <dd>
          {verticalLabel(dataset)}, {unitsLabel(dataset.vertical.units)}
        </dd>
        <dt>Position reference</dt>
        <dd>
          {dataset.horizontalReference}
          {dataset.referenceEpoch ? `. Epoch ${dataset.referenceEpoch}` : ''}
        </dd>
        <dt>Detail</dt>
        <dd>
          One value per {dataset.gridResolution} square. {dataset.surfaceType}.
        </dd>
      </dl>
      <h4>Limits</h4>
      <ul>
        {dataset.knownLimitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h4>Service</h4>
      <ul className="service-list">
        {dataset.sources.map((source) => {
          const state = health[source.id];
          const layerError = layerErrors[source.id];
          return (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
              <span className="small">
                {' '}
                ({!state || state.state === 'checking' ? 'checking' : state.state === 'ok' ? 'reachable' : 'not reachable'})
              </span>
              {(layerError || state?.state === 'error') && (
                <div className="notice error">
                  {layerError ?? state?.message ?? 'The service did not answer.'}{' '}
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

function BayFloorDetails({ layerErrors, onRetry }: { layerErrors: Props['layerErrors']; onRetry: Props['onRetry'] }) {
  const layerError = layerErrors[BAY_FLOOR.source.id];
  return (
    <details className="dataset-details">
      <summary>{BAY_FLOOR.displayName}</summary>
      <p>{BAY_FLOOR.description}</p>
      <dl>
        <dt>Date</dt>
        <dd>{BAY_FLOOR.compiledLabel}.</dd>
        <dt>Source</dt>
        <dd>{BAY_FLOOR.sourceOrganization}</dd>
        <dt>Height reference</dt>
        <dd>
          {BAY_FLOOR.verticalDatum}. {BAY_FLOOR.unitsNote}
        </dd>
        <dt>Detail</dt>
        <dd>{BAY_FLOOR.gridResolution}</dd>
      </dl>
      <h4>Limits</h4>
      <ul>
        {BAY_FLOOR.knownLimitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        <a href={BAY_FLOOR.source.url} target="_blank" rel="noopener noreferrer">
          {BAY_FLOOR.source.label}
        </a>
      </p>
      {layerError && (
        <div className="notice error">
          {layerError}{' '}
          <button type="button" onClick={() => onRetry(BAY_FLOOR.source.id)}>
            Retry
          </button>
        </div>
      )}
    </details>
  );
}

export function InfoPanel(props: Props) {
  const { selected, samples, sampling, mode, modern, historical, showBayFloor, bayFloorSample } = props;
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

  const shown = new Set(comparing ? [modern.id, historical.id] : [modern.id]);
  const all = DATASETS.filter((dataset) => byId.has(dataset.id));
  const onMap = all.filter((dataset) => shown.has(dataset.id));
  const others = all.filter((dataset) => !shown.has(dataset.id));
  const totalCount = samples?.length ?? 0;
  const doneCount = (samples ?? []).filter((sample) => sample.summary !== 'pending').length;
  const errors = (samples ?? []).filter((sample) => sample.summary === 'error');

  const row = (dataset: ElevationDataset) => {
    const sample = byId.get(dataset.id);
    return (
      <tr key={dataset.id} className={shown.has(dataset.id) ? 'shown' : undefined}>
        <th scope="row">
          {dataset.shortName}
          <span className="small"> {dataset.surveyLabel}</span>
        </th>
        <td>
          {sample?.summary === 'pending' && <span className="spinner" aria-hidden="true" />}
          {sampleText(sample, dataset)}
        </td>
      </tr>
    );
  };

  const station = props.station;
  const readings = props.stationReadings;

  return (
    <div className="panel-body">
      {station && (
        <section className="selected station">
          <div className="selected-head">
            <p className="coords">
              {station.name}
              <span className="small">
                Live NOAA station {station.id}. {STATION_KINDS.filter((item) => station.kinds.includes(item.kind)).map((item) => item.label).join(', ')}.
              </span>
            </p>
            <button type="button" className="quiet" onClick={props.onStationRefresh}>
              Refresh
            </button>
            <button type="button" className="quiet" onClick={props.onStationClose}>
              Close
            </button>
          </div>
          {readings === 'loading' && (
            <p className="live reading" role="status">
              <span className="spinner" aria-hidden="true" /> Reading the station
            </p>
          )}
          {Array.isArray(readings) && readings.length === 0 && <p className="notice">NOAA returned no current readings for this station.</p>}
          {Array.isArray(readings) && readings.length > 0 && (
            <table>
              <caption className="sr-only">Latest readings at {station.name}</caption>
              <tbody>
                {readings.map((reading) => (
                  <tr key={reading.label}>
                    <th scope="row">
                      {reading.label}
                      <span className="small">
                        {formatObservationTime(reading.time)}
                        {reading.stale ? '. Old reading.' : ''}
                      </span>
                    </th>
                    <td>{reading.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="small">
            Preliminary readings, not yet verified by NOAA.{' '}
            <a href={stationPageUrl(station.id, station.kinds)} target="_blank" rel="noopener noreferrer">
              Station page at NOAA
            </a>
          </p>
        </section>
      )}
      <section className="selected">
        {!selected ? (
          <p className="prompt">Click the map to read elevations.</p>
        ) : (
          <>
            <div className="selected-head">
              <p className="coords">{formatLonLat(selected)}</p>
              <button type="button" className="quiet" onClick={props.onCopyCoordinates}>
                Copy
              </button>
              <button type="button" className="quiet" onClick={props.onClear}>
                Clear
              </button>
            </div>

            {sampling && (
              <p className="live reading" role="status" aria-live="polite">
                <span className="spinner" aria-hidden="true" /> Reading: {doneCount} of {totalCount} (<Elapsed since={props.sampleStarted} />)
              </p>
            )}

            {samples && (
              <table aria-busy={sampling}>
                <caption className="sr-only">Elevation at the selected location</caption>
                <tbody>
                  {onMap.map(row)}
                  {showBayFloor && bayFloorSample && (
                    <tr className="shown">
                      <th scope="row">
                        {bayFloorSample === 'pending' ? BAY_FLOOR.shortName : noaaLabel(bayFloorSample)}
                        <span className="small"> {bayFloorSample === 'pending' ? 'NOAA NCEI' : noaaSourceLine(bayFloorSample)}</span>
                      </th>
                      <td>
                        {bayFloorSample === 'pending' ? (
                          <>
                            <span className="spinner" aria-hidden="true" />
                            Reading
                          </>
                        ) : (
                          formatBayFloor(bayFloorSample.outcome)
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {samples && others.length > 0 && (
              <details className="more">
                <summary>Other surveys at this point</summary>
                <table>
                  <tbody>{others.map(row)}</tbody>
                </table>
              </details>
            )}

            {!sampling && errors.length > 0 && (
              <div className="notice error">
                {errors.length === 1 ? 'One service' : `${errors.length} services`} did not answer. {errors[0].message}{' '}
                <button type="button" onClick={props.onResample}>
                  Try again
                </button>
              </div>
            )}

            {comparing && assessment && !assessment.allowed && (
              <details className="more">
                <summary>Why is there no difference shown?</summary>
                <p>Each value is that survey's own measurement. The app does not subtract them because:</p>
                <ul>
                  {assessment.blockers.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                  {assessment.cautions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            )}
            {comparing && assessment?.allowed && difference != null && (
              <p className="difference">
                Change: {difference > 0 ? '+' : ''}
                {difference.toFixed(2)} ft
              </p>
            )}

            {samples && !sampling && (
              <button type="button" className="quiet" onClick={props.onCopyResults}>
                Copy these results
              </button>
            )}
          </>
        )}
      </section>

      <Accordion id="about-surveys" title="About these surveys">
        <DatasetDetails dataset={modern} health={props.health} layerErrors={props.layerErrors} onRetry={props.onRetry} />
        {comparing && <DatasetDetails dataset={historical} health={props.health} layerErrors={props.layerErrors} onRetry={props.onRetry} />}
        {showBayFloor && <BayFloorDetails layerErrors={props.layerErrors} onRetry={props.onRetry} />}
        <button type="button" className="quiet" onClick={props.onCopySources}>
          Copy source information
        </button>
      </Accordion>

      <Accordion id="terms" title="What the terms mean">
        <dl className="glossary">
          <dt>Elevation</dt>
          <dd>Ground height above a zero near average sea level. Negative means below that zero, as on many Delta islands.</dd>
          <dt>Value over water</dt>
          <dd>A flat placeholder the survey assigns to water. Not a tide, water level or depth.</dd>
          <dt>Piers</dt>
          <dd>A pier on piles reads as water. The surveys keep ground only and remove structures.</dd>
          <dt>NAVD88</dt>
          <dd>The national height reference these surveys use. Not a tide level.</dd>
          <dt>Geoid model</dt>
          <dd>The model a survey uses to place the NAVD88 zero. Surveys with different models do not share exactly the same zero.</dd>
          <dt>NOAA model</dt>
          <dd>One NOAA surface that joins sea-floor soundings and land LiDAR. The map draws it in the water. A click reads it anywhere and labels the value bay floor or land. Heights are relative to NAVD88. Not a chart depth. Not for navigation.</dd>
          <dt>Cell size</dt>
          <dd>The spacing of a model's grid. Not the survey detail behind it. Bay-floor values between soundings are estimates.</dd>
          <dt>Live station</dt>
          <dd>A NOAA sensor reporting water level, current or weather every few minutes. The terrain layers are not live.</dd>
          <dt>Not covered / No data</dt>
          <dd>The survey did not fly this spot, or flew it but holds no value here.</dd>
        </dl>
      </Accordion>

      <Accordion id="limits" title="Limits of this tool">
        <ul>
          <li>Shows measured ground from past surveys. The terrain does not update.</li>
          <li>Does not predict flooding. Use official warnings, tsunami maps and incident command direction.</li>
          <li>Cannot show damage from an event after the latest survey.</li>
          <li>Does not subtract one survey from another yet.</li>
        </ul>
      </Accordion>
    </div>
  );
}
