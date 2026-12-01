/**
 * LIVE NOAA STATIONS
 *
 * Real-time observations from NOAA CO-OPS, including the San Francisco Bay
 * PORTS sensors. Public service: no key, no account, no SFMX server.
 *
 * These are live WATER and WEATHER readings. The terrain layers are not
 * live. The app keeps the two visibly separate.
 */

/** Station metadata service. */
export const COOPS_METADATA_URL = 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi';
/** Observation service. */
export const COOPS_DATA_URL = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter';
/** NOAA asks each caller to name itself. */
export const COOPS_APPLICATION = 'SFMX_Elevation_Explorer';

/**
 * Only stations inside this box appear on the map.
 * North edge reaches past the Port of West Sacramento (about 38.56 N).
 * East edge reaches past the Port of Stockton (about 121.32 W).
 */
export const STATION_BOX = { west: -123.2, south: 37.3, east: -121.1, north: 38.75 };

/** Readings refresh on this cycle while a station is selected. NOAA reports every 6 minutes. */
export const STATION_REFRESH_MS = 6 * 60 * 1000;

/** A reading older than this gets an "old reading" flag. */
export const STALE_AFTER_MINUTES = 30;

export type StationKind = 'waterlevels' | 'currents' | 'met' | 'airgap' | 'visibility';

/** Station lists the app asks NOAA for, and how each kind draws on the map. */
export const STATION_KINDS: { kind: StationKind; label: string; marker: 'circle' | 'diamond' | 'square' | 'triangle' }[] = [
  { kind: 'waterlevels', label: 'Water level', marker: 'circle' },
  { kind: 'currents', label: 'Currents', marker: 'diamond' },
  { kind: 'airgap', label: 'Bridge air gap', marker: 'triangle' },
  { kind: 'met', label: 'Weather only', marker: 'square' },
  { kind: 'visibility', label: 'Visibility', marker: 'square' },
];

export function stationPageUrl(id: string, kinds: StationKind[]): string {
  return kinds.includes('currents') && !kinds.includes('waterlevels')
    ? `https://tidesandcurrents.noaa.gov/cdata/StationInfo?id=${encodeURIComponent(id)}`
    : `https://tidesandcurrents.noaa.gov/stationhome.html?id=${encodeURIComponent(id)}`;
}
