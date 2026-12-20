/** Application settings. Edit values here, not inside components. */
import type { DisplayStyle } from '../types';

/** Shown in the bottom bar so a user can tell which version loaded. Keep in step with package.json. */
export const APP_VERSION = '0.8.0';
export const APP_TITLE = 'San Francisco Bay and Delta Elevation Explorer';
export const APP_SUBTITLE = 'Historical Terrain Comparison and Emergency Planning';

/** Opening view: the whole Bay and Delta region. */
export const INITIAL_VIEW = { lon: -122.0, lat: 37.95, zoom: 9 };

/**
 * Quick navigation. These only move the map.
 * They do not promise that any survey covers the location.
 * Coordinates are approximate centers chosen for this project.
 */
export const QUICK_LINKS: { id: string; label: string; lon: number; lat: number; zoom: number }[] = [
  { id: 'sf-waterfront', label: 'San Francisco waterfront', lon: -122.3937, lat: 37.7955, zoom: 14 },
  { id: 'port-oakland', label: 'Port of Oakland', lon: -122.315, lat: 37.805, zoom: 13 },
  { id: 'port-richmond', label: 'Port of Richmond', lon: -122.365, lat: 37.915, zoom: 13 },
  { id: 'port-redwood-city', label: 'Port of Redwood City', lon: -122.21, lat: 37.513, zoom: 14 },
  { id: 'oakland-alameda', label: 'Oakland and Alameda shoreline', lon: -122.27, lat: 37.78, zoom: 13 },
  { id: 'south-bay', label: 'South San Francisco Bay', lon: -122.05, lat: 37.48, zoom: 11 },
  { id: 'suisun-bay', label: 'Suisun Bay', lon: -122.02, lat: 38.07, zoom: 11 },
  { id: 'carquinez', label: 'Carquinez Strait', lon: -122.19, lat: 38.045, zoom: 12 },
  { id: 'port-benicia', label: 'Port of Benicia', lon: -122.156, lat: 38.043, zoom: 14 },
  { id: 'delta', label: 'Sacramento-San Joaquin Delta', lon: -121.6, lat: 38.05, zoom: 10 },
  { id: 'port-stockton', label: 'Port of Stockton', lon: -121.322, lat: 37.953, zoom: 13 },
  { id: 'mt-tam', label: 'Mount Tamalpais (Marin)', lon: -122.5776, lat: 37.9293, zoom: 13 },
  { id: 'richardson-bay', label: 'Richardson Bay and Sausalito (Marin)', lon: -122.49, lat: 37.87, zoom: 13 },
  { id: 'port-west-sac', label: 'Port of West Sacramento', lon: -121.545, lat: 38.565, zoom: 13 },
];

/**
 * Basemaps. All are public tile services that need no API key or secret.
 * The USGS services are government hosted.
 * The Esri services are free to view with attribution; check Esri terms
 * before heavy production use.
 */
export const BASEMAPS: { id: string; label: string; url: string; kind: 'streets' | 'aerial' }[] = [
  {
    id: 'gray',
    label: 'Light gray map (Esri)',
    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer',
    kind: 'streets',
  },
  {
    id: 'usgs-topo',
    label: 'Topographic map (USGS)',
    url: 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer',
    kind: 'streets',
  },
  {
    id: 'streets',
    label: 'Street map (Esri)',
    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer',
    kind: 'streets',
  },
  {
    id: 'imagery',
    label: 'Aerial imagery (Esri)',
    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
    kind: 'aerial',
  },
  {
    id: 'usgs-imagery',
    label: 'Aerial imagery (USGS)',
    url: 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer',
    kind: 'aerial',
  },
];
export const DEFAULT_BASEMAP_ID = 'gray';

/**
 * Fixed elevation ranges, in feet. Every dataset uses the SAME range and the
 * SAME colors, so a color means the same elevation in every survey year.
 * The app never auto-stretches contrast per layer.
 */
export const ELEVATION_RANGES: { id: string; label: string; min: number; max: number }[] = [
  { id: 'shore', label: 'Shoreline and low ground (-10 to 30 ft)', min: -10, max: 30 },
  { id: 'delta', label: 'Delta islands (-25 to 25 ft)', min: -25, max: 25 },
  { id: 'wide', label: 'Wider terrain (-25 to 200 ft)', min: -25, max: 200 },
  { id: 'hills', label: 'Hills and mountains (0 to 2,600 ft)', min: 0, max: 2600 },
];
export const DEFAULT_RANGE_ID = 'shore';

/** Color stops, low to high. Used by both the map renderer and the legend. */
export const COLOR_STOPS: Record<Exclude<DisplayStyle, 'hillshade'>, string[]> = {
  // Perceptually ordered and readable with common color-vision differences.
  color: ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725'],
  gray: ['#111111', '#f5f5f5'],
};

export const DEFAULT_OPACITY = 0.8;

/** Hillshade vertical exaggeration. Low-lying terrain needs it to show relief. */
export const HILLSHADE_EXAGGERATION = 3;

/** Place-name search limits results to this box (west, north, east, south). */
export const SEARCH_VIEWBOX = { west: -123.3, north: 38.9, east: -121.0, south: 37.1 };

/** Longest wait for one request to a government service. */
export const REQUEST_TIMEOUT_MS = 15000;

export const SUPPORT_LINKS: { label: string; url: string }[] = [
  { label: 'DWR Elevation Services Directory', url: 'https://gis.water.ca.gov/arcgisimg/rest/services/elevation' },
  { label: 'Marin County LiDAR Services Directory', url: 'https://gis.marinpublic.com/arcgis/rest/services/LIDAR' },
  { label: 'NOAA Digital Coast', url: 'https://coast.noaa.gov/' },
  { label: 'NOAA Data Access Viewer', url: 'https://coast.noaa.gov/dataviewer/' },
  { label: 'NOAA Tides and Currents', url: 'https://tidesandcurrents.noaa.gov/' },
  { label: 'San Francisco Estuary Wetlands Regional Monitoring Program', url: 'https://data.wrmp.org' },
  { label: 'ArcGIS Maps SDK for JavaScript', url: 'https://developers.arcgis.com/javascript/latest/' },
];
