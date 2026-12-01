import { metersToFeet } from '../config/supportLayers';
import type { ElevationDataset, LonLat, SampleOutcome } from '../types';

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
