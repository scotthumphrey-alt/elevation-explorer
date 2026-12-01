/**
 * NOAA CO-OPS access: station lists and latest observations.
 *
 * Everything returned is untrusted text. Callers render it as plain text.
 * Request shapes follow NOAA's published API. As of 2026-11-30 nobody has
 * run these calls from a live browser for this project.
 */
import {
  COOPS_APPLICATION,
  COOPS_DATA_URL,
  COOPS_METADATA_URL,
  STALE_AFTER_MINUTES,
  STATION_BOX,
  STATION_KINDS,
  type StationKind,
} from '../config/liveStations';
import { REQUEST_TIMEOUT_MS } from '../config/settings';

export interface LiveStation {
  id: string;
  name: string;
  lon: number;
  lat: number;
  kinds: StationKind[];
}

export interface StationReading {
  label: string;
  value: string;
  /** Observation time as NOAA reports it, in GMT. Use formatObservationTime to show it. */
  time: string | null;
  stale: boolean;
  note?: string;
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const timeout = new AbortController();
  const timer = window.setTimeout(() => timeout.abort(), REQUEST_TIMEOUT_MS);
  const onAbort = () => timeout.abort();
  signal?.addEventListener('abort', onAbort);
  try {
    const response = await fetch(url, { signal: timeout.signal, credentials: 'omit' });
    if (!response.ok) throw new Error(`NOAA answered with HTTP ${response.status}.`);
    return await response.json();
  } catch (err) {
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (timeout.signal.aborted) throw new Error('NOAA did not answer in time.');
    if (err instanceof TypeError) throw new Error('Could not reach the NOAA station service.');
    throw err;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

/** Stations of every configured kind inside the Bay and Delta box, merged by ID. */
export async function fetchStations(signal?: AbortSignal): Promise<{ stations: LiveStation[]; failedKinds: StationKind[] }> {
  const merged = new Map<string, LiveStation>();
  const failedKinds: StationKind[] = [];
  await Promise.all(
    STATION_KINDS.map(async ({ kind }) => {
      try {
        const json = (await getJson(`${COOPS_METADATA_URL}/stations.json?type=${kind}`, signal)) as {
          stations?: unknown[];
          stationList?: unknown[];
        };
        const list = Array.isArray(json.stations) ? json.stations : Array.isArray(json.stationList) ? json.stationList : [];
        for (const item of list) {
          const row = item as Record<string, unknown>;
          const id = typeof row.id === 'string' || typeof row.id === 'number' ? String(row.id).slice(0, 20) : '';
          const lat = Number(row.lat);
          const lon = Number(row.lng);
          if (!id || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
          if (lon < STATION_BOX.west || lon > STATION_BOX.east || lat < STATION_BOX.south || lat > STATION_BOX.north) continue;
          const existing = merged.get(id);
          if (existing) {
            if (!existing.kinds.includes(kind)) existing.kinds.push(kind);
          } else {
            merged.set(id, { id, name: String(row.name ?? id).slice(0, 80), lat, lon, kinds: [kind] });
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') throw err;
        failedKinds.push(kind);
      }
    }),
  );
  return { stations: [...merged.values()].sort((a, b) => a.name.localeCompare(b.name)), failedKinds };
}

/** NOAA returns "YYYY-MM-DD HH:MM". The app asks for GMT so the time is unambiguous. */
function parseGmt(time: string | null | undefined): Date | null {
  if (!time) return null;
  const parsed = new Date(`${time.replace(' ', 'T')}Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isStale(time: string | null): boolean {
  const parsed = parseGmt(time);
  if (!parsed) return false;
  return (Date.now() - parsed.getTime()) / 60000 > STALE_AFTER_MINUTES;
}

/** Observation time in the viewer's own time zone. */
export function formatObservationTime(time: string | null): string {
  const parsed = parseGmt(time);
  if (!parsed) return 'time not reported';
  return parsed.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
}

type Row = Record<string, string | undefined>;

async function latest(station: string, product: string, extra: Record<string, string>, signal?: AbortSignal): Promise<Row | null> {
  const params = new URLSearchParams({
    date: 'latest',
    station,
    product,
    units: 'english',
    time_zone: 'gmt',
    format: 'json',
    application: COOPS_APPLICATION,
    ...extra,
  });
  try {
    const json = (await getJson(`${COOPS_DATA_URL}?${params.toString()}`, signal)) as { data?: Row[]; error?: unknown };
    if (!json || json.error || !Array.isArray(json.data) || json.data.length === 0) return null;
    return json.data[json.data.length - 1];
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return null;
  }
}

function numberText(text: string | undefined, digits: number): string | null {
  if (text == null || text === '') return null;
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? value.toFixed(digits) : null;
}

/**
 * Latest observations for one station. Asks for every product that fits the
 * station's kinds. A product the station does not report simply drops out.
 */
export async function fetchStationReadings(station: LiveStation, signal?: AbortSignal): Promise<StationReading[]> {
  const jobs: Promise<StationReading | null>[] = [];
  const simple = (label: string, product: string, unit: string, digits: number, extra: Record<string, string> = {}, note?: string) =>
    latest(station.id, product, extra, signal).then((row): StationReading | null => {
      const value = numberText(row?.v, digits);
      return value == null ? null : { label, value: `${value} ${unit}`, time: row?.t ?? null, stale: isStale(row?.t ?? null), note };
    });

  if (station.kinds.includes('waterlevels')) {
    jobs.push(simple('Water level, NAVD88', 'water_level', 'ft', 2, { datum: 'NAVD' }, 'Same height reference as the LiDAR surveys.'));
    jobs.push(simple('Water level, MLLW', 'water_level', 'ft', 2, { datum: 'MLLW' }, 'Chart datum.'));
  }
  if (station.kinds.includes('currents')) {
    jobs.push(
      latest(station.id, 'currents', {}, signal).then((row): StationReading | null => {
        const speed = numberText(row?.s, 2);
        const direction = numberText(row?.d, 0);
        if (speed == null) return null;
        return {
          label: 'Current',
          value: `${speed} kn${direction != null ? ` toward ${direction}° true` : ''}`,
          time: row?.t ?? null,
          stale: isStale(row?.t ?? null),
        };
      }),
    );
  }
  if (station.kinds.includes('airgap')) {
    jobs.push(simple('Bridge air gap', 'air_gap', 'ft', 1, {}, 'Clearance above the water surface.'));
  }
  if (station.kinds.includes('waterlevels') || station.kinds.includes('met')) {
    jobs.push(
      latest(station.id, 'wind', {}, signal).then((row): StationReading | null => {
        const speed = numberText(row?.s, 0);
        if (speed == null) return null;
        const gust = numberText(row?.g, 0);
        const from = row?.dr ? ` from ${String(row.dr).slice(0, 4)}` : '';
        return {
          label: 'Wind',
          value: `${speed} kn${from}${gust != null ? `, gusts ${gust} kn` : ''}`,
          time: row?.t ?? null,
          stale: isStale(row?.t ?? null),
        };
      }),
    );
    jobs.push(simple('Air pressure', 'air_pressure', 'mb', 1));
    jobs.push(simple('Air temperature', 'air_temperature', '°F', 0));
    jobs.push(simple('Water temperature', 'water_temperature', '°F', 0));
  }
  if (station.kinds.includes('visibility')) {
    jobs.push(simple('Visibility', 'visibility', 'nmi', 1));
  }
  const results = await Promise.all(jobs);
  return results.filter((item): item is StationReading => item !== null);
}
