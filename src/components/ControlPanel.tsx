import { useRef, useState, type FormEvent } from 'react';
import { selectableDatasets } from '../config/datasets';
import { BASEMAPS, ELEVATION_RANGES, QUICK_LINKS } from '../config/settings';
import { searchPlaces, type SearchResult } from '../services/geocode';
import { STATUS_LABEL, type ComparisonMode, type DisplayStyle, type ElevationDataset, type LonLat } from '../types';
import { Legend } from './Legend';

interface Props {
  modern: ElevationDataset;
  historical: ElevationDataset;
  mode: ComparisonMode;
  switchShow: 'historical' | 'modern';
  style: DisplayStyle;
  rangeId: string;
  basemapId: string;
  opacity: number;
  showCoverage: boolean;
  onModern(id: string): void;
  onHistorical(id: string): void;
  onMode(mode: ComparisonMode): void;
  onSwitchShow(): void;
  onStyle(style: DisplayStyle): void;
  onRange(id: string): void;
  onBasemap(id: string): void;
  onOpacity(value: number): void;
  onShowCoverage(value: boolean): void;
  onGoTo(point: LonLat, zoom: number): void;
}

const MODES: { id: ComparisonMode; label: string; help: string }[] = [
  { id: 'single', label: 'One survey', help: 'Show the modern survey only.' },
  { id: 'switch', label: 'Switch layers', help: 'Flip between the two surveys on one map.' },
  { id: 'side', label: 'Side by side', help: 'Two linked maps. Historical on the left, modern on the right.' },
  { id: 'swipe', label: 'Swipe', help: 'One map with a divider you drag. Historical on the left, modern on the right.' },
];

/** One plain sentence on what the status means for this survey. */
function statusHint(dataset: ElevationDataset): string {
  if (dataset.status === 'available') return STATUS_LABEL[dataset.status];
  return `${STATUS_LABEL[dataset.status]}: shows elevations. ${dataset.knownLimitations[0] ?? ''}`;
}

export function ControlPanel(props: Props) {
  const { modern, historical, mode } = props;
  const datasets = selectableDatasets();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchMessage, setSearchMessage] = useState('');
  const [searching, setSearching] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function onSearch(event: FormEvent) {
    event.preventDefault();
    const text = query.trim();
    if (!text) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setSearching(true);
    setSearchMessage('');
    setResults([]);
    try {
      const found = await searchPlaces(text, controller.signal);
      if (found.length === 0) {
        setSearchMessage('No match in the Bay and Delta region. Try another name or enter coordinates.');
      } else if (found.length === 1) {
        props.onGoTo(found[0], found[0].zoom);
        setSearchMessage(`Moved to ${found[0].label}.`);
      } else {
        setResults(found);
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setSearchMessage(err instanceof Error ? err.message : 'Search failed.');
      }
    } finally {
      setSearching(false);
    }
  }

  const sameSurvey = modern.id === historical.id;

  return (
    <div className="panel-body">
      <section>
        <h2>Find a location</h2>
        <form onSubmit={onSearch} className="search-form" role="search">
          <label htmlFor="search-input">Place name or coordinates</label>
          <div className="row">
            <input
              id="search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Port of Stockton, or 37.80, -122.27"
              autoComplete="off"
            />
            <button type="submit" disabled={searching}>
              {searching ? 'Searching' : 'Go'}
            </button>
          </div>
        </form>
        <p className="live" role="status" aria-live="polite">
          {searchMessage}
        </p>
        {results.length > 0 && (
          <ul className="search-results">
            {results.map((result) => (
              <li key={`${result.lat},${result.lon}`}>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    props.onGoTo(result, result.zoom);
                    setResults([]);
                    setSearchMessage(`Moved to ${result.label}.`);
                  }}
                >
                  {result.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor="quick-link">Quick navigation</label>
        <select
          id="quick-link"
          value=""
          onChange={(event) => {
            const link = QUICK_LINKS.find((item) => item.id === event.target.value);
            if (link) props.onGoTo(link, link.zoom);
          }}
        >
          <option value="">Choose a waterfront area</option>
          {QUICK_LINKS.map((link) => (
            <option key={link.id} value={link.id}>
              {link.label}
            </option>
          ))}
        </select>
        <p className="hint">Quick links move the map. A survey may not cover every area.</p>
      </section>

      <section>
        <h2>Surveys</h2>
        <label htmlFor="modern-select">Modern survey</label>
        <select id="modern-select" value={modern.id} onChange={(event) => props.onModern(event.target.value)}>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>
              {dataset.displayName} ({dataset.surveyLabel})
            </option>
          ))}
        </select>
        <p className="hint">{statusHint(modern)}</p>

        <label htmlFor="historical-select">Historical survey</label>
        <select id="historical-select" value={historical.id} onChange={(event) => props.onHistorical(event.target.value)}>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>
              {dataset.displayName} ({dataset.surveyLabel})
            </option>
          ))}
        </select>
        <p className="hint">{statusHint(historical)}</p>
        {sameSurvey && mode !== 'single' && <p className="notice">Both selections are the same survey. Choose a different historical survey to compare.</p>}
      </section>

      <section>
        <h2>Compare</h2>
        <div role="radiogroup" aria-label="Comparison mode" className="mode-group">
          {MODES.map((item) => (
            <label key={item.id} className={`mode-option${mode === item.id ? ' selected' : ''}`}>
              <input type="radio" name="mode" value={item.id} checked={mode === item.id} onChange={() => props.onMode(item.id)} />
              <span>
                <strong>{item.label}</strong>
                <small>{item.help}</small>
              </span>
            </label>
          ))}
        </div>
        {mode === 'switch' && (
          <button type="button" className="primary wide" onClick={props.onSwitchShow}>
            Showing {props.switchShow === 'historical' ? historical.shortName : modern.shortName}. Switch to{' '}
            {props.switchShow === 'historical' ? modern.shortName : historical.shortName}
          </button>
        )}
      </section>

      <section>
        <h2>Display</h2>
        <label htmlFor="style-select">Elevation style</label>
        <select id="style-select" value={props.style} onChange={(event) => props.onStyle(event.target.value as DisplayStyle)}>
          <option value="color">Color elevation</option>
          <option value="gray">Grayscale elevation</option>
          <option value="hillshade">Hillshade</option>
        </select>

        <label htmlFor="range-select">Elevation range</label>
        <select id="range-select" value={props.rangeId} onChange={(event) => props.onRange(event.target.value)} disabled={props.style === 'hillshade'}>
          {ELEVATION_RANGES.map((range) => (
            <option key={range.id} value={range.id}>
              {range.label}
            </option>
          ))}
        </select>

        <label htmlFor="opacity-range">Elevation layer opacity: {Math.round(props.opacity * 100)} percent</label>
        <input
          id="opacity-range"
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(props.opacity * 100)}
          onChange={(event) => props.onOpacity(Number(event.target.value) / 100)}
        />

        <label htmlFor="basemap-select">Background map</label>
        <select id="basemap-select" value={props.basemapId} onChange={(event) => props.onBasemap(event.target.value)}>
          {BASEMAPS.map((basemap) => (
            <option key={basemap.id} value={basemap.id}>
              {basemap.label}
            </option>
          ))}
        </select>

        <label className="check">
          <input type="checkbox" checked={props.showCoverage} onChange={(event) => props.onShowCoverage(event.target.checked)} />
          Show survey coverage outlines
        </label>
      </section>

      <Legend style={props.style} rangeId={props.rangeId} mode={mode} modern={modern} historical={historical} showCoverage={props.showCoverage} />
    </div>
  );
}
