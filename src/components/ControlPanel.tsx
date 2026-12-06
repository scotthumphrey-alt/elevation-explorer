import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { selectableDatasets } from '../config/datasets';
import { BASEMAPS, ELEVATION_RANGES, QUICK_LINKS } from '../config/settings';
import { searchPlaces, type SearchResult } from '../services/geocode';
import type { ComparisonMode, DisplayStyle, ElevationDataset, LonLat } from '../types';
import { loadSections, saveSection } from '../utils/savedState';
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
  showBayFloor: boolean;
  showStations: boolean;
  stationsMessage: string;
  onShowStations(value: boolean): void;
  onModern(id: string): void;
  onHistorical(id: string): void;
  onMode(mode: ComparisonMode): void;
  onSwitchShow(): void;
  onStyle(style: DisplayStyle): void;
  onRange(id: string): void;
  onBasemap(id: string): void;
  onOpacity(value: number): void;
  onShowCoverage(value: boolean): void;
  onShowBayFloor(value: boolean): void;
  onGoTo(point: LonLat, zoom: number): void;
  onReset(): void;
  onSelfTest(): void;
}

const MODES: { id: ComparisonMode; label: string; help: string }[] = [
  { id: 'single', label: 'One', help: 'Shows the modern survey.' },
  { id: 'switch', label: 'Switch', help: 'Flip between the two surveys.' },
  { id: 'side', label: 'Side by side', help: 'Historical left, modern right. The maps move together.' },
  { id: 'swipe', label: 'Swipe', help: 'Drag the divider. Historical left, modern right.' },
];

/**
 * Collapsible section. Keeps the panel short until the user opens a part.
 * The app remembers whether the user left each section open or rolled up.
 */
export function Accordion({ id, title, open, children }: { id: string; title: string; open?: boolean; children: ReactNode }) {
  const [isOpen] = useState(() => loadSections()[id] ?? Boolean(open));
  return (
    <details className="acc" open={isOpen} onToggle={(event) => saveSection(id, (event.currentTarget as HTMLDetailsElement).open)}>
      <summary>{title}</summary>
      <div className="acc-body">{children}</div>
    </details>
  );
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
        setSearchMessage('No match. Try another name or coordinates.');
      } else if (found.length === 1) {
        props.onGoTo(found[0], found[0].zoom);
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
      <Accordion id="find" title="Find a location" open>
        <form onSubmit={onSearch} className="search-form" role="search">
          <label htmlFor="search-input" className="sr-only">
            Place name or coordinates
          </label>
          <div className="row">
            <input
              id="search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Place, or 37.80, -122.27"
              autoComplete="off"
            />
            <button type="submit" disabled={searching}>
              {searching ? '...' : 'Go'}
            </button>
          </div>
        </form>
        {searchMessage && (
          <p className="live" role="status">
            {searchMessage}
          </p>
        )}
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
                  }}
                >
                  {result.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor="quick-link" className="sr-only">
          Quick navigation
        </label>
        <select
          id="quick-link"
          value=""
          onChange={(event) => {
            const link = QUICK_LINKS.find((item) => item.id === event.target.value);
            if (link) props.onGoTo(link, link.zoom);
          }}
        >
          <option value="">Jump to a waterfront area</option>
          {QUICK_LINKS.map((link) => (
            <option key={link.id} value={link.id}>
              {link.label}
            </option>
          ))}
        </select>
      </Accordion>

      <Accordion id="surveys" title="Surveys" open>
        <label htmlFor="modern-select">Modern</label>
        <select id="modern-select" value={modern.id} onChange={(event) => props.onModern(event.target.value)}>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>
              {dataset.displayName}
            </option>
          ))}
        </select>

        <label htmlFor="historical-select">Historical</label>
        <select id="historical-select" value={historical.id} onChange={(event) => props.onHistorical(event.target.value)}>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>
              {dataset.displayName}
            </option>
          ))}
        </select>
        {sameSurvey && mode !== 'single' && <p className="notice">Pick two different surveys to compare.</p>}

        <span className="field-label" id="mode-label">
          Compare
        </span>
        <div role="radiogroup" aria-labelledby="mode-label" className="segmented">
          {MODES.map((item) => (
            <label key={item.id} className={mode === item.id ? 'selected' : undefined} title={item.help}>
              <input type="radio" name="mode" value={item.id} checked={mode === item.id} onChange={() => props.onMode(item.id)} />
              {item.label}
            </label>
          ))}
        </div>
        {mode === 'switch' && (
          <button type="button" className="primary wide" onClick={props.onSwitchShow}>
            Show {props.switchShow === 'historical' ? modern.shortName : historical.shortName}
          </button>
        )}
      </Accordion>

      <Accordion id="layers" title="Layers and display">
        <label className="check">
          <input type="checkbox" checked={props.showBayFloor} onChange={(event) => props.onShowBayFloor(event.target.checked)} />
          NOAA model: bay floor on the map, value on click
        </label>
        <label className="check">
          <input type="checkbox" checked={props.showStations} onChange={(event) => props.onShowStations(event.target.checked)} />
          Live NOAA stations: tide, current, wind
        </label>
        {props.showStations && props.stationsMessage && (
          <p className="hint" role="status">
            {props.stationsMessage}
          </p>
        )}
        <label className="check">
          <input type="checkbox" checked={props.showCoverage} onChange={(event) => props.onShowCoverage(event.target.checked)} />
          Survey coverage outlines
        </label>

        <label htmlFor="style-select">Elevation style</label>
        <select id="style-select" value={props.style} onChange={(event) => props.onStyle(event.target.value as DisplayStyle)}>
          <option value="color">Color</option>
          <option value="gray">Grayscale</option>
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

        <label htmlFor="opacity-range">Opacity: {Math.round(props.opacity * 100)}%</label>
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
        <button type="button" className="quiet reset" onClick={props.onSelfTest}>
          Run accuracy test
        </button>{' '}
        <button type="button" className="quiet reset" onClick={props.onReset}>
          Reset to the starting setup
        </button>
      </Accordion>

      <Legend
        style={props.style}
        rangeId={props.rangeId}
        mode={mode}
        modern={modern}
        historical={historical}
        showCoverage={props.showCoverage}
        showBayFloor={props.showBayFloor}
        showStations={props.showStations}
      />
    </div>
  );
}
