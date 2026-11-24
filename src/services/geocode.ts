/**
 * Location search.
 *
 * 1. If the text looks like coordinates ("37.80, -122.27"), use them directly.
 * 2. Otherwise ask OpenStreetMap Nominatim for a place name.
 *
 * Nominatim needs no API key. Its usage policy allows light use only
 * (about one request per second, no autocomplete). The app therefore
 * searches only when the user submits the form.
 * A higher-volume deployment should switch to a keyed geocoder.
 */
import { REQUEST_TIMEOUT_MS, SEARCH_VIEWBOX } from '../config/settings';
import type { LonLat } from '../types';

export interface SearchResult extends LonLat {
  label: string;
  zoom: number;
}

/** Accepts "lat, lon" or "lon, lat" in decimal degrees for this region. */
export function parseCoordinates(text: string): LonLat | null {
  const match = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const a = Number.parseFloat(match[1]);
  const b = Number.parseFloat(match[2]);
  // Northern California: latitude is positive, longitude is negative.
  if (a > 0 && b < 0 && Math.abs(a) <= 90 && Math.abs(b) <= 180) return { lat: a, lon: b };
  if (a < 0 && b > 0 && Math.abs(b) <= 90 && Math.abs(a) <= 180) return { lat: b, lon: a };
  // Bare positive pair: assume "lat, lon" with west longitude typed without the minus sign.
  if (a > 0 && b > 0 && a <= 90 && b <= 180 && b > 90) return { lat: a, lon: -b };
  return null;
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
  const coords = parseCoordinates(query);
  if (coords) {
    return [{ ...coords, label: `${coords.lat.toFixed(5)}, ${coords.lon.toFixed(5)}`, zoom: 15 }];
  }
  const { west, north, east, south } = SEARCH_VIEWBOX;
  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    limit: '5',
    countrycodes: 'us',
    viewbox: `${west},${north},${east},${south}`,
    bounded: '1',
  });
  const timeout = new AbortController();
  const timer = window.setTimeout(() => timeout.abort(), REQUEST_TIMEOUT_MS);
  signal?.addEventListener('abort', () => timeout.abort());
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      signal: timeout.signal,
      credentials: 'omit',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`Search service answered with HTTP ${response.status}.`);
    const rows = (await response.json()) as { display_name?: string; lat?: string; lon?: string; type?: string }[];
    if (!Array.isArray(rows)) return [];
    return rows
      .map((row) => ({
        label: String(row.display_name ?? '').slice(0, 160),
        lat: Number.parseFloat(String(row.lat)),
        lon: Number.parseFloat(String(row.lon)),
        zoom: 15,
      }))
      .filter((row) => Number.isFinite(row.lat) && Number.isFinite(row.lon) && row.label);
  } catch (err) {
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    throw new Error('Place search is unavailable right now. Enter coordinates such as "37.80, -122.27" or use a quick link.');
  } finally {
    window.clearTimeout(timer);
  }
}
