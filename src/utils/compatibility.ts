/**
 * VERTICAL DATUM SAFETY
 *
 * Decides whether the app may subtract one dataset's elevation from another's.
 *
 * Drawing two layers on one map is a horizontal operation. It says nothing
 * about whether their heights share a common zero. Two "NAVD88" surveys built
 * with different geoid models (for example GEOID12B and GEOID18) can differ
 * by several centimeters from the model alone, before any real ground change.
 *
 * Policy: the app shows a difference only when every check below passes.
 * It applies no approximate correction. Anyone who wants a correction
 * (for example an NGS VDatum or geoid-grid adjustment) must approve the
 * method and its stated uncertainty first, then update the registry.
 */
import type { ElevationDataset } from '../types';

export interface ComparisonAssessment {
  allowed: boolean;
  /** Plain-language reasons a difference is withheld. Empty when allowed. */
  blockers: string[];
  /** Cautions that apply even when a difference is allowed. */
  cautions: string[];
}

const FEET_PER_UNIT: Record<string, number> = {
  ftUS: 1,
  // International foot to US survey foot. The gap is 2 parts per million:
  // 0.0002 ft at 100 ft of elevation. Recorded for completeness.
  ft: 0.999998,
  m: 3.280833333333333,
};

/** Convert an elevation to US survey feet. Returns null for unknown units. */
export function toUsSurveyFeet(value: number, units: string | null): number | null {
  if (!units || !(units in FEET_PER_UNIT)) return null;
  return value * FEET_PER_UNIT[units];
}

export function assessNumericComparison(a: ElevationDataset, b: ElevationDataset): ComparisonAssessment {
  const blockers: string[] = [];
  const cautions: string[] = [];

  if (a.id === b.id) {
    blockers.push('Both selections are the same survey.');
    return { allowed: false, blockers, cautions };
  }

  if (!a.vertical.datum || !b.vertical.datum) {
    const which = [a, b].filter((d) => !d.vertical.datum).map((d) => d.shortName).join(' and ');
    blockers.push(`The publisher does not state the vertical datum for ${which}.`);
  } else if (a.vertical.datum !== b.vertical.datum) {
    blockers.push(`Different vertical datums: ${a.vertical.datum} and ${b.vertical.datum}.`);
  }

  if (!a.vertical.geoid || !b.vertical.geoid) {
    const which = [a, b].filter((d) => !d.vertical.geoid).map((d) => d.shortName).join(' and ');
    blockers.push(`The publisher does not name the geoid model for ${which}.`);
  } else if (a.vertical.geoid !== b.vertical.geoid) {
    blockers.push(
      `Different geoid models: ${a.shortName} uses ${a.vertical.geoid}, ${b.shortName} uses ${b.vertical.geoid}. Heights from different geoid models do not share exactly the same zero.`,
    );
  }

  if (!a.vertical.units || !b.vertical.units) {
    const which = [a, b].filter((d) => !d.vertical.units).map((d) => d.shortName).join(' and ');
    blockers.push(`Elevation units are not stated for ${which}.`);
  }

  // The registry flag is the final gate. A person sets it after review.
  if (blockers.length === 0 && !(a.canCompareNumerically && b.canCompareNumerically)) {
    blockers.push('Numerical comparison for this pair has not been reviewed and approved in the dataset registry.');
  }

  if (a.horizontalReference !== b.horizontalReference) {
    cautions.push('The surveys use different horizontal references. The same map point can fall about a meter apart on the ground between surveys.');
  }
  if (a.gridResolution !== b.gridResolution) {
    cautions.push(`Grid spacing differs (${a.gridResolution} and ${b.gridResolution}).`);
  }
  if (a.hydroflattened === 'yes' || b.hydroflattened === 'yes') {
    cautions.push('At least one survey is hydroflattened. Values over water are flattened surfaces, not ground.');
  }

  return { allowed: blockers.length === 0, blockers, cautions };
}
