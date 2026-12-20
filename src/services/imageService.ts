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
import type { CoverageRings, LonLat, NoaaSample, NoaaTile, SampleOutcome, ServiceHealth, ServiceSource } from '../types';
import { lonLatToWebMercator } from '../utils/coordinates';
import { projectToNative } from '../utils/projection';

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

type IdentifyJson = {
  value?: string | number;
  location?: { x?: number; y?: number; spatialReference?: { wkid?: number } };
};

export async function identifyOnce(serviceUrl: string, geometry: string, signal?: AbortSignal): Promise<SampleOutcome> {
  const params = new URLSearchParams({
    geometry,
    geometryType: 'esriGeometryPoint',
    returnGeometry: 'false',
    returnCatalogItems: 'false',
    f: 'json',
  });
  try {
    const json = await getJson<IdentifyJson>(`${serviceUrl}/identify?${params.toString()}`, signal);
    const raw = json.value;
    const value = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number.parseFloat(raw) : Number.NaN;
    if (raw === undefined || raw === 'NoData' || !Number.isFinite(value)) return { kind: 'nodata' };
    // Guard against sentinel "no data" numbers that some rasters carry.
    if (value < -1000 || value > 30000) return { kind: 'nodata' };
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
 * Sample one elevation value from one image service.
 *
 * Two ways to ask, tried in order:
 *
 * 1. Native coordinates. The browser projects the point into the survey's
 *    own coordinate system and sends plain "x,y". The server does no
 *    reprojection. Confirmed on 2026-11-22 for the 2025, Suisun and
 *    Bouldin services.
 * 2. Web Mercator (WKID 102100). The server reprojects the point.
 *    Confirmed on 2026-11-22 for the 2017-18 Delta, 2007 Delta and Bouldin
 *    services. Not confirmed for the 2025 services.
 *
 * The services reject longitude/latitude (WKID 4326) points with
 * "Transformation is unavailable", so the app never sends those.
 *
 * Both paths are HORIZONTAL only. Neither changes the vertical datum.
 */
export async function sampleElevation(source: ServiceSource, point: LonLat, signal?: AbortSignal): Promise<SampleOutcome> {
  let first: SampleOutcome | null = null;
  if (source.nativeWkid != null) {
    const native = await projectToNative(point, source.nativeWkid);
    if (native) {
      first = await identifyOnce(source.url, `${native.x},${native.y}`, signal);
      if (first.kind !== 'error') return first;
    }
  }
  const { x, y } = lonLatToWebMercator(point);
  const second = await identifyOnce(source.url, JSON.stringify({ x, y, spatialReference: { wkid: 102100 } }), signal);
  if (second.kind !== 'error') return second;
  // Both failed. Report the more informative message.
  return first && first.kind === 'error' && first.message !== second.message
    ? { kind: 'error', message: `${second.message} (Native-coordinate request: ${first.message})` }
    : second;
}

/**
 * Sample the NOAA coastal model and report which source tile answered.
 *
 * The NOAA service is a mosaic of many models. Its identify operation can
 * list the tiles under the point and flag the one it used. The app shows
 * that tile's datum, cell size and completion year beside the value, so
 * the label reflects the actual source at the clicked spot.
 * The service works in longitude/latitude, so no projection is needed.
 */
export async function sampleNoaaModel(serviceUrl: string, point: LonLat, signal?: AbortSignal): Promise<NoaaSample> {
  const params = new URLSearchParams({
    geometry: `${point.lon},${point.lat}`,
    geometryType: 'esriGeometryPoint',
    returnGeometry: 'false',
    returnCatalogItems: 'true',
    f: 'json',
  });
  try {
    const json = await getJson<{
      value?: string | number;
      catalogItems?: { features?: { attributes?: Record<string, unknown> }[] };
      catalogItemVisibilities?: number[];
    }>(`${serviceUrl}/identify?${params.toString()}`, signal);
    const raw = json.value;
    const value = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number.parseFloat(raw) : Number.NaN;
    if (raw === undefined || raw === 'NoData' || !Number.isFinite(value) || value < -12000 || value > 9000) {
      return { outcome: { kind: 'nodata' }, tile: null };
    }
    let tile: NoaaTile | null = null;
    const features = json.catalogItems?.features ?? [];
    const visibilities = json.catalogItemVisibilities ?? [];
    const used = visibilities.findIndex((flag) => flag > 0);
    const attributes = features[used >= 0 ? used : 0]?.attributes;
    if (attributes) {
      const completed = num(attributes.DateCompleted);
      tile = {
        name: typeof attributes.Name === 'string' ? attributes.Name.slice(0, 80) : null,
        verticalDatum: typeof attributes.VerticalDatum === 'string' ? attributes.VerticalDatum.slice(0, 20) : null,
        cellArcSeconds: num(attributes.CellsizeArcseconds),
        completedYear: completed != null ? new Date(completed).getUTCFullYear() : null,
      };
    }
    return { outcome: { kind: 'value', value, nativeX: point.lon, nativeY: point.lat, nativeWkid: 4326 }, tile };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return { outcome: { kind: 'error', message: err instanceof Error ? err.message : 'Unknown error' }, tile: null };
  }
}

/**
 * Fetch the survey footprint from the service's queryBoundary operation.
 * This is the outline of the mosaic, not the rectangular service extent,
 * except for services whose queryBoundary returns only a rectangle.
 * Returns null when the service cannot supply one.
 */
export async function fetchCoverage(serviceUrl: string, signal?: AbortSignal): Promise<CoverageRings | null> {
  try {
    type Envelope = { xmin?: number; ymin?: number; xmax?: number; ymax?: number };
    const json = await getJson<{ shape?: { rings?: number[][][] } & Envelope; rings?: number[][][] }>(
      `${serviceUrl}/queryBoundary?outSR=4326&f=json`,
      signal,
    );
    let rings = json.shape?.rings ?? json.rings;
    // Some services (Marin County) return only a bounding rectangle, not a
    // footprint polygon. Use the rectangle as the outline.
    const box = json.shape;
    if (!Array.isArray(rings) && box && [box.xmin, box.ymin, box.xmax, box.ymax].every((v) => typeof v === 'number' && Number.isFinite(v))) {
      const { xmin, ymin, xmax, ymax } = box as Required<Envelope>;
      rings = [[[xmin, ymin], [xmin, ymax], [xmax, ymax], [xmax, ymin], [xmin, ymin]]];
    }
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

/**
 * Read one pixel through the service's getSamples operation.
 * This is a different server operation from identify. The accuracy test
 * uses it as an independent second opinion on the same native coordinates.
 */
export async function getSampleAt(serviceUrl: string, x: number, y: number, wkid: number, signal?: AbortSignal): Promise<SampleOutcome> {
  const params = new URLSearchParams({
    geometry: JSON.stringify({ x, y, spatialReference: { wkid } }),
    geometryType: 'esriGeometryPoint',
    returnFirstValueOnly: 'true',
    f: 'json',
  });
  try {
    const json = await getJson<{ samples?: { value?: string | number; location?: { x?: number; y?: number } }[] }>(
      `${serviceUrl}/getSamples?${params.toString()}`,
      signal,
    );
    const sample = Array.isArray(json.samples) ? json.samples[0] : undefined;
    if (!sample) return { kind: 'nodata' };
    const raw = sample.value;
    // Multi-band answers arrive as "v1 v2". These services have one band.
    const value = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number.parseFloat(raw.split(' ')[0]) : Number.NaN;
    if (raw === undefined || raw === 'NoData' || !Number.isFinite(value) || value < -12000 || value > 30000) return { kind: 'nodata' };
    return { kind: 'value', value, nativeX: num(sample.location?.x), nativeY: num(sample.location?.y), nativeWkid: wkid };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return { kind: 'error', message: err instanceof Error ? err.message : 'Unknown error' };
  }
}
