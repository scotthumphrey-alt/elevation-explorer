import { BAY_FLOOR, metersToFeet } from '../config/supportLayers';
import type { ElevationDataset, LonLat, NoaaSample, SampleOutcome } from '../types';

export function formatLonLat(point: LonLat, digits = 5): string {
  const ns = point.lat >= 0 ? 'N' : 'S';
  const ew = point.lon >= 0 ? 'E' : 'W';
  return `${Math.abs(point.lat).toFixed(digits)}° ${ns}, ${Math.abs(point.lon).toFixed(digits)}° ${ew}`;
}

export function formatLonLatPlain(point: LonLat, digits = 6): string {
  return `${point.lat.toFixed(digits)}, ${point.lon.toFixed(digits)}`;
}

export function unitsLabel(units: string | null): string {
  switch (units) {
    case 'ftUS':
      return 'ft (US survey)';
    case 'ft':
      return 'ft';
    case 'm':
      return 'm';
    default:
      return 'units not stated';
  }
}

export function shortUnits(units: string | null): string {
  if (units === 'm') return 'm';
  if (units === 'ftUS' || units === 'ft') return 'ft';
  return '(units not stated)';
}

export function formatElevation(value: number, units: string | null): string {
  return `${value.toFixed(2)} ${shortUnits(units)}`;
}

export function verticalLabel(dataset: ElevationDataset): string {
  const datum = dataset.vertical.datum ?? 'Vertical datum not stated';
  const geoid = dataset.vertical.geoid ?? 'geoid not stated';
  return `${datum} (${geoid})`;
}

export function nowStamp(): string {
  return new Date().toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });
}

/** Bay-floor value: feet first, source meters in brackets. */
export function formatBayFloor(outcome: SampleOutcome): string {
  switch (outcome.kind) {
    case 'value':
      return `${metersToFeet(outcome.value).toFixed(1)} ft (${outcome.value.toFixed(2)} m)`;
    case 'nodata':
    case 'outside':
      return 'no data here';
    default:
      return 'service did not answer';
  }
}

/**
 * Name a NOAA model reading by what it is at the clicked spot:
 * bay floor where the value is at or below the water threshold, land above it.
 */
export function noaaLabel(sample: NoaaSample): string {
  if (sample.outcome.kind !== 'value') return 'NOAA model';
  return sample.outcome.value <= BAY_FLOOR.showAtOrBelow ? 'Bay floor (NOAA model)' : 'Land (NOAA model)';
}

/** Second line under the label: the actual source tile's facts. */
export function noaaSourceLine(sample: NoaaSample): string {
  const tile = sample.tile;
  if (!tile) return 'NOAA NCEI';
  const parts: string[] = [];
  if (tile.completedYear) parts.push(`compiled ${tile.completedYear}`);
  if (tile.cellArcSeconds) {
    const meters = tile.cellArcSeconds * 30.87;
    parts.push(meters < 100 ? `about ${Math.round(metersToFeet(meters) / 5) * 5} ft cells` : `about ${Math.round(meters)} m cells`);
  }
  if (tile.verticalDatum) parts.push(tile.verticalDatum);
  return parts.length ? parts.join(', ') : 'NOAA NCEI';
}
