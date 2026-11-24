/**
 * Direct access to government ArcGIS ImageServer REST endpoints.
 *
 * The browser asks each service only for small answers:
 * metadata, one pixel value, or a coverage outline.
 * It never downloads a regional raster.
 *
 * All responses are untrusted data. Callers must render them as plain text.
 */
import { REQUEST_TIMEOUT_MS } from '../config/settings';
import type { CoverageRings, LonLat, SampleOutcome, ServiceHealth } from '../types';
import { lonLatToWebMercator } from '../utils/coordinates';

interface ArcGisError {
  error?: { code?: number; message?: string; details?: string[] };
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const timeout = new AbortController();
  const timer = window.setTimeout(() => timeout.abort(), REQUEST_TIMEOUT_MS);
  const onAbort = () => timeout.abort();
  signal?.addEventListener('abort', onAbort);
  try {
    const response = await fetch(url, { signal: timeout.signal, credentials: 'omit' });
    if (!response.ok) {
      throw new Error(`The service answered with HTTP ${response.status}.`);
    }
    const json = (await response.json()) as T & ArcGisError;
    if (json && typeof json === 'object' && json.error) {
      const detail = Array.isArray(json.error.details) ? json.error.details.join(' ') : '';
      throw new Error(`${json.error.message ?? 'Service error'} ${detail}`.trim());
    }
    return json;
  } catch (err) {
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (timeout.signal.aborted) throw new Error('The service did not answer in time.');
    if (err instanceof TypeError) {
      // fetch() reports network failures and blocked cross-origin requests this way.
      throw new Error('Could not reach the service. It may be offline, or it may block requests from this website.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Fetch live service metadata. Doubles as the connectivity check. */
export async function fetchServiceHealth(serviceUrl: string, signal?: AbortSignal): Promise<ServiceHealth> {
  try {
    const meta = await getJson<Record<string, unknown>>(`${serviceUrl}?f=json`, signal);
    const sr = (meta.spatialReference ?? {}) as Record<string, unknown>;
    const minValues = Array.isArray(meta.minValues) ? meta.minValues : [];
    const maxValues = Array.isArray(meta.maxValues) ? meta.maxValues : [];
    return {
      state: 'ok',
      live: {
        pixelSizeX: num(meta.pixelSizeX),
        pixelSizeY: num(meta.pixelSizeY),
        wkid: num(sr.wkid),
        latestWkid: num(sr.latestWkid),
        minValue: num(minValues[0]),
        maxValue: num(maxValues[0]),
        copyrightText: typeof meta.copyrightText === 'string' ? meta.copyrightText.slice(0, 300) : null,
        currentVersion: meta.currentVersion != null ? String(meta.currentVersion).slice(0, 20) : null,
      },
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return { state: 'error', message: err instanceof Error ? err.message : 'Unknown error' };
  }
}

/**
 * Sample one elevation value from one image service.
 *
 * The point goes to the server in Web Mercator (WKID 102100), the same
 * coordinate system the map uses to request imagery. Testing on 2026-11-22
 * showed these DWR services reject points sent as longitude/latitude
 * (WKID 4326) with "Transformation is unavailable", but accept Web Mercator.
 * Using the map's own coordinate system also means the sampled pixel is the
 * pixel the user sees under the pointer.
 *
 * The server projects the point into the survey's native coordinate system.
 * That is a HORIZONTAL operation only. It does nothing to the vertical datum.
 */
export async function sampleElevation(serviceUrl: string, point: LonLat, signal?: AbortSignal): Promise<SampleOutcome> {
  const { x, y } = lonLatToWebMercator(point);
  const geometry = JSON.stringify({ x, y, spatialReference: { wkid: 102100 } });
  const params = new URLSearchParams({
    geometry,
    geometryType: 'esriGeometryPoint',
    returnGeometry: 'false',
    returnCatalogItems: 'false',
    f: 'json',
  });
  try {
    const json = await getJson<{
      value?: string | number;
      location?: { x?: number; y?: number; spatialReference?: { wkid?: number } };
    }>(`${serviceUrl}/identify?${params.toString()}`, signal);

    const raw = json.value;
    const value = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number.parseFloat(raw) : Number.NaN;
    if (raw === undefined || raw === 'NoData' || !Number.isFinite(value)) {
      return { kind: 'nodata' };
    }
    // Guard against sentinel "no data" numbers that some rasters carry.
    if (value < -1000 || value > 30000) {
      return { kind: 'nodata' };
    }
    return {
      kind: 'value',
      value,
      nativeX: num(json.location?.x),
      nativeY: num(json.location?.y),
      nativeWkid: num(json.location?.spatialReference?.wkid),
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return { kind: 'error', message: err instanceof Error ? err.message : 'Unknown error' };
  }
}

/**
 * Fetch the survey footprint from the service's queryBoundary operation.
 * This is the outline of the mosaic, not the rectangular service extent.
 * Returns null when the service cannot supply one.
 */
export async function fetchCoverage(serviceUrl: string, signal?: AbortSignal): Promise<CoverageRings | null> {
  try {
    const json = await getJson<{ shape?: { rings?: number[][][] }; rings?: number[][][] }>(
      `${serviceUrl}/queryBoundary?outSR=4326&f=json`,
      signal,
    );
    const rings = json.shape?.rings ?? json.rings;
    if (!Array.isArray(rings) || rings.length === 0) return null;
    const clean = rings
      .filter((ring) => Array.isArray(ring) && ring.length >= 4)
      .map((ring) => ring.map((pt) => [Number(pt[0]), Number(pt[1])]))
      .filter((ring) => ring.every((pt) => Number.isFinite(pt[0]) && Number.isFinite(pt[1]) && Math.abs(pt[0]) <= 180 && Math.abs(pt[1]) <= 90));
    return clean.length ? { rings: clean } : null;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return null;
  }
}
