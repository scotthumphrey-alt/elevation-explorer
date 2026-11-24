/**
 * Elevation renderers.
 *
 * Every layer gets the same fixed elevation range and the same colors.
 * The app turns off all automatic contrast adjustment, so a color always
 * means the same elevation in every survey year.
 */
import Color from '@arcgis/core/Color.js';
import RasterShadedReliefRenderer from '@arcgis/core/renderers/RasterShadedReliefRenderer.js';
import RasterStretchRenderer from '@arcgis/core/renderers/RasterStretchRenderer.js';
import AlgorithmicColorRamp from '@arcgis/core/rest/support/AlgorithmicColorRamp.js';
import MultipartColorRamp from '@arcgis/core/rest/support/MultipartColorRamp.js';
import { COLOR_STOPS, ELEVATION_RANGES, HILLSHADE_EXAGGERATION } from '../config/settings';
import type { DisplayStyle } from '../types';

export type ElevationRenderer = RasterStretchRenderer | RasterShadedReliefRenderer;

function buildRamp(stops: string[]): MultipartColorRamp {
  const parts: AlgorithmicColorRamp[] = [];
  for (let i = 0; i < stops.length - 1; i += 1) {
    parts.push(
      new AlgorithmicColorRamp({
        algorithm: 'lab-lch',
        fromColor: new Color(stops[i]),
        toColor: new Color(stops[i + 1]),
      }),
    );
  }
  return new MultipartColorRamp({ colorRamps: parts });
}

export function getRange(rangeId: string): { min: number; max: number } {
  return ELEVATION_RANGES.find((range) => range.id === rangeId) ?? ELEVATION_RANGES[0];
}

/** Build a fresh renderer. Each layer needs its own instance. */
export function buildRenderer(style: DisplayStyle, rangeId: string): ElevationRenderer {
  if (style === 'hillshade') {
    // The map requests pixels in Web Mercator, so ground distances are in
    // meters while elevations are in feet. 0.3048 converts feet to meters.
    return new RasterShadedReliefRenderer({
      hillshadeType: 'multi-directional',
      scalingType: 'none',
      zFactor: 0.3048 * HILLSHADE_EXAGGERATION,
    });
  }
  const { min, max } = getRange(rangeId);
  return new RasterStretchRenderer({
    stretchType: 'min-max',
    // Fixed statistics: the stretch never adapts to what is on screen.
    customStatistics: [{ min, max, avg: (min + max) / 2, stddev: (max - min) / 4 }],
    dynamicRangeAdjustment: false,
    useGamma: false,
    computeGamma: false,
    colorRamp: buildRamp(COLOR_STOPS[style]),
  });
}

/** Key that changes only when the renderer must be rebuilt. */
export function rendererKey(style: DisplayStyle, rangeId: string): string {
  return style === 'hillshade' ? 'hillshade' : `${style}:${rangeId}`;
}
