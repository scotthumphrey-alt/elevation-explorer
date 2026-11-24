/** Coordinate helpers. Horizontal only. Nothing here touches vertical datums. */
import type { CoverageRings, LonLat } from '../types';

const EARTH_RADIUS_M = 6378137;

/** Longitude/latitude (degrees) to Web Mercator meters (WKID 102100 / EPSG 3857). */
export function lonLatToWebMercator({ lon, lat }: LonLat): { x: number; y: number } {
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const x = (lon * Math.PI * EARTH_RADIUS_M) / 180;
  const y = EARTH_RADIUS_M * Math.log(Math.tan(Math.PI / 4 + (clampedLat * Math.PI) / 360));
  return { x, y };
}

/** Ray-casting point-in-ring test in longitude/latitude space. */
function inRing(point: LonLat, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const crosses = yi > point.lat !== yj > point.lat && point.lon < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

/**
 * Is the point inside the coverage outline?
 * Uses the even-odd rule across all rings, so holes count as outside.
 */
export function pointInCoverage(point: LonLat, coverage: CoverageRings): boolean {
  let inside = false;
  for (const ring of coverage.rings) {
    if (inRing(point, ring)) inside = !inside;
  }
  return inside;
}

/** Bounding box of a coverage outline: [west, south, east, north]. */
export function coverageBounds(coverage: CoverageRings): [number, number, number, number] {
  let west = 180;
  let south = 90;
  let east = -180;
  let north = -90;
  for (const ring of coverage.rings) {
    for (const [lon, lat] of ring) {
      if (lon < west) west = lon;
      if (lon > east) east = lon;
      if (lat < south) south = lat;
      if (lat > north) north = lat;
    }
  }
  return [west, south, east, north];
}

/** Quick test: do two outlines' bounding boxes overlap at all? */
export function boundsOverlap(a: CoverageRings, b: CoverageRings): boolean {
  const [aw, as, ae, an] = coverageBounds(a);
  const [bw, bs, be, bn] = coverageBounds(b);
  return aw <= be && bw <= ae && as <= bn && bs <= an;
}
