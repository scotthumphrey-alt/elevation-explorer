/**
 * Client-side horizontal projection.
 *
 * Converts a longitude/latitude point into a survey's own coordinate system
 * so the app can ask the service for a pixel in the service's native
 * coordinates. Horizontal only. Vertical values are never altered.
 *
 * The ArcGIS projection engine picks its default datum transformation.
 * Expect the projected point to land within about a meter of the true spot.
 */
import Point from '@arcgis/core/geometry/Point.js';
import SpatialReference from '@arcgis/core/geometry/SpatialReference.js';
import * as projectOperator from '@arcgis/core/geometry/operators/projectOperator.js';
import type { LonLat } from '../types';

let loading: Promise<void> | null = null;

/** Returns null when the engine cannot load or does not know the system. */
export async function projectToNative(point: LonLat, wkid: number): Promise<{ x: number; y: number } | null> {
  try {
    if (!projectOperator.isLoaded()) {
      loading ??= projectOperator.load();
      await loading;
    }
    const source = new Point({ longitude: point.lon, latitude: point.lat });
    const result = projectOperator.execute(source, new SpatialReference({ wkid })) as Point | null | undefined;
    if (!result || !Number.isFinite(result.x) || !Number.isFinite(result.y)) return null;
    return { x: result.x, y: result.y };
  } catch {
    loading = null;
    return null;
  }
}
