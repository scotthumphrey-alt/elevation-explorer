/**
 * SUPPORT LAYERS
 *
 * Context layers that are not LiDAR surveys and never take part in
 * survey-to-survey comparison. Today: one NOAA layer for the bay floor.
 */
import type { ServiceSource } from '../types';

export interface BayFloorLayer {
  id: string;
  displayName: string;
  shortName: string;
  source: ServiceSource;
  sourceOrganization: string;
  /** What the layer is, in one or two plain sentences. */
  description: string;
  verticalDatum: string;
  /** Units of the values the service returns. */
  units: 'm';
  unitsNote: string;
  gridResolution: string;
  /** When NOAA compiled the product. Not a survey date. */
  compiledLabel: string;
  /**
   * The map shows this layer only where its value is at or below this
   * number (service units). 0 m NAVD88 sits close to the low-tide line in
   * San Francisco Bay, so the layer colors the bay floor and leaves land
   * to the LiDAR surveys.
   */
  showAtOrBelow: number;
  /** Color scale limits, in service units. */
  rangeMin: number;
  rangeMax: number;
  /** Deep to shallow. */
  colorStops: string[];
  attribution: string;
  knownLimitations: string[];
  verificationNotes: string;
}

export const BAY_FLOOR: BayFloorLayer = {
  id: 'noaa-ncei-topobathy',
  displayName: 'NOAA coastal elevation model (NCEI)',
  shortName: 'NOAA model',
  source: {
    id: 'noaa-ncei-dem-mosaic',
    label: 'NOAA NCEI DEM mosaic service',
    url: 'https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer',
    serviceType: 'ArcGIS ImageServer',
    nativeWkid: 4326,
    nativeCrsName: 'Longitude and latitude (WKID 4326)',
  },
  sourceOrganization: 'NOAA National Centers for Environmental Information (NCEI)',
  description:
    'A NOAA model that joins sea-floor soundings and land LiDAR into one surface. It covers both water and land. The map draws it in the water only. A click reads it anywhere, and the app labels the value as bay floor or land. This is NCEI data, not nowCOAST or BlueTopo.',
  verticalDatum: 'NAVD88',
  units: 'm',
  unitsNote: 'The service does not state units. NCEI publishes these coastal models in meters. The app converts to feet for display.',
  gridResolution: '1/9 arc-second, about 10 ft (3 m)',
  compiledLabel: 'Compiled by NOAA, October 2022, from soundings and surveys of many dates',
  showAtOrBelow: 0,
  rangeMin: -30.48,
  rangeMax: 0,
  colorStops: ['#08306b', '#2171b5', '#6baed6', '#deebf7'],
  attribution: 'NOAA NCEI',
  knownLimitations: [
    'A compiled model, not one survey. The soundings behind it have many dates, some old. The bay floor moves.',
    'Values are heights relative to NAVD88, not chart depths. A chart measures depth below a low-tide level.',
    'Cell size is the grid, not the survey detail. Where soundings are sparse, values between them are estimates. A dredged channel holds more real detail than open bay floor, and the model does not say which is which.',
    'Not for navigation.',
    'Much coarser than the LiDAR: one value per 10 ft square, against 1 ft for the 2025 survey.',
  ],
  verificationNotes:
    '2026-11-30, server-side: metadata retrieved; identify with longitude/latitude returned -7.67833 in mid-bay east of San Francisco and 2.99678 at the Ferry Building, both from tile ncei19_n38x00_w122x50_2022v1 (NAVD 88, 1/9 arc-second, completed 2022-10-03). Not tested: in-browser display, the server-side Mask function the map uses to hide land, cross-origin access.',
};

/** Meters to feet (international foot). Display only. */
export function metersToFeet(value: number): number {
  return value / 0.3048;
}
