/**
 * Shareable links. The whole map state lives in the URL fragment (#...),
 * so sharing needs no database and nothing goes to any server.
 */
import { DEFAULT_HISTORICAL_ID, DEFAULT_MODERN_ID, getDataset } from '../config/datasets';
import { BASEMAPS, DEFAULT_BASEMAP_ID, DEFAULT_OPACITY, DEFAULT_RANGE_ID, ELEVATION_RANGES, INITIAL_VIEW } from '../config/settings';
import type { ComparisonMode, DisplayStyle, LonLat } from '../types';

export interface AppUrlState {
  center: LonLat;
  zoom: number;
  modernId: string;
  historicalId: string;
  mode: ComparisonMode;
  style: DisplayStyle;
  rangeId: string;
  basemapId: string;
  opacity: number;
  showCoverage: boolean;
  showBayFloor: boolean;
  showStations: boolean;
  selected: LonLat | null;
}

const MODES: ComparisonMode[] = ['single', 'switch', 'side', 'swipe'];
const STYLES: DisplayStyle[] = ['color', 'gray', 'hillshade'];

export function defaultUrlState(): AppUrlState {
  return {
    center: { lon: INITIAL_VIEW.lon, lat: INITIAL_VIEW.lat },
    zoom: INITIAL_VIEW.zoom,
    modernId: DEFAULT_MODERN_ID,
    historicalId: DEFAULT_HISTORICAL_ID,
    mode: 'single',
    style: 'color',
    rangeId: DEFAULT_RANGE_ID,
    basemapId: DEFAULT_BASEMAP_ID,
    opacity: DEFAULT_OPACITY,
    showCoverage: true,
    showBayFloor: false,
    showStations: false,
    selected: null,
  };
}

function parsePair(text: string | null): LonLat | null {
  if (!text) return null;
  const [lon, lat] = text.split(',').map((part) => Number.parseFloat(part));
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lon) > 180 || Math.abs(lat) > 85) return null;
  return { lon, lat };
}

/** Read state from the fragment. Unknown or invalid values fall back to defaults. */
export function readUrlState(hash: string): AppUrlState {
  const state = defaultUrlState();
  const params = new URLSearchParams(hash.replace(/^#/, ''));

  const center = parsePair(params.get('c'));
  if (center) state.center = center;
  const zoom = Number.parseFloat(params.get('z') ?? '');
  if (Number.isFinite(zoom) && zoom >= 3 && zoom <= 22) state.zoom = zoom;

  const selectable = (id: string | null) => {
    const dataset = getDataset(id);
    return dataset && dataset.status !== 'unavailable' && dataset.sources.length > 0 ? dataset.id : null;
  };
  state.modernId = selectable(params.get('a')) ?? state.modernId;
  state.historicalId = selectable(params.get('b')) ?? state.historicalId;

  const mode = params.get('m') as ComparisonMode | null;
  if (mode && MODES.includes(mode)) state.mode = mode;
  const style = params.get('s') as DisplayStyle | null;
  if (style && STYLES.includes(style)) state.style = style;
  const range = params.get('r');
  if (range && ELEVATION_RANGES.some((item) => item.id === range)) state.rangeId = range;
  const basemap = params.get('bm');
  if (basemap && BASEMAPS.some((item) => item.id === basemap)) state.basemapId = basemap;
  const opacity = Number.parseFloat(params.get('o') ?? '');
  if (Number.isFinite(opacity) && opacity >= 0 && opacity <= 1) state.opacity = opacity;
  if (params.get('cov') === '0') state.showCoverage = false;
  if (params.get('bf') === '1') state.showBayFloor = true;
  if (params.get('st') === '1') state.showStations = true;
  state.selected = parsePair(params.get('p'));
  return state;
}

export function writeUrlState(state: AppUrlState): string {
  const params = new URLSearchParams();
  params.set('c', `${state.center.lon.toFixed(5)},${state.center.lat.toFixed(5)}`);
  params.set('z', state.zoom.toFixed(2));
  params.set('a', state.modernId);
  params.set('b', state.historicalId);
  params.set('m', state.mode);
  params.set('s', state.style);
  params.set('r', state.rangeId);
  params.set('bm', state.basemapId);
  params.set('o', state.opacity.toFixed(2));
  if (!state.showCoverage) params.set('cov', '0');
  if (state.showBayFloor) params.set('bf', '1');
  if (state.showStations) params.set('st', '1');
  if (state.selected) params.set('p', `${state.selected.lon.toFixed(6)},${state.selected.lat.toFixed(6)}`);
  return `#${params.toString()}`;
}
