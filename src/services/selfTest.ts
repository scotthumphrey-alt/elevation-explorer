/**
 * ACCURACY SELF-TEST
 *
 * Runs in the user's browser against the live services. For each random
 * point it asks the service for the elevation three ways and compares:
 *
 *   A. The app's own click path: the browser projects the point into the
 *      survey's coordinates and calls identify.
 *   B. A second locating route: the point goes to identify in Web Mercator
 *      and the SERVER does the projection. Different math, same question.
 *   C. A second reading route: the same native coordinates go to the
 *      service's getSamples operation instead of identify.
 *
 * What a result means:
 *   - A and C disagree  -> FAIL. Same pixel, two answers. Something is wrong.
 *   - A and B disagree  -> NOTE. The two projections landed on slightly
 *     different ground. Expected on steep slopes; worth a look if common.
 *   - The number the app would print differs from the service value -> FAIL.
 *
 * What the test cannot tell: whether the survey measured the ground
 * correctly. That rests on the publishing agency.
 */
import { selectableDatasets } from '../config/datasets';
import { BAY_FLOOR, metersToFeet } from '../config/supportLayers';
import type { CoverageRings, LonLat, SampleOutcome, ServiceSource } from '../types';
import { lonLatToWebMercator, coverageBounds, pointInCoverage } from '../utils/coordinates';
import { formatBayFloor, formatElevation } from '../utils/format';
import { projectToNative } from '../utils/projection';
import { getSampleAt, identifyOnce } from './imageService';

/** A and C must match this closely (same pixel). Service values carry a few decimals. */
export const SAME_PIXEL_TOLERANCE = 0.011;
/** A and B may differ up to this before the point earns a note. Feet for LiDAR, meters for the NOAA model. */
export const ROUTE_TOLERANCE = 0.5;

export type Verdict = 'pass' | 'note' | 'fail' | 'no-answer';

export interface PointResult {
  targetId: string;
  point: LonLat;
  a: SampleOutcome;
  b: SampleOutcome;
  c: SampleOutcome;
  verdict: Verdict;
  reasons: string[];
  /** |A - B| in the survey's elevation units. */
  routeDifference: number | null;
  /** Ground distance between the two projections, in the survey's map units. */
  positionOffset: number | null;
}

export interface TargetSummary {
  targetId: string;
  label: string;
  units: string;
  mapUnits: string;
  skipped: string | null;
  points: number;
  pass: number;
  note: number;
  fail: number;
  noAnswer: number;
  withValue: number;
  medianRouteDifference: number | null;
  maxRouteDifference: number | null;
  medianPositionOffset: number | null;
  maxPositionOffset: number | null;
}

export interface SelfTestReport {
  startedAt: string;
  finishedAt: string | null;
  pointsPerSurvey: number;
  checks: number;
  results: PointResult[];
  summaries: TargetSummary[];
  stopped: boolean;
}

interface Target {
  id: string;
  label: string;
  source: ServiceSource;
  /** Elevation units for display. */
  units: string;
  mapUnits: string;
  /** How the app prints a value from this target. */
  print(value: number): string;
  /** Turns the printed number back into service units, to check the display path. */
  unprint(text: string): number;
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((x, y) => x - y);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function buildTargets(): Target[] {
  const targets: Target[] = [];
  for (const dataset of selectableDatasets()) {
    if (!dataset.canQueryElevation) continue;
    for (const source of dataset.sources) {
      targets.push({
        id: source.id,
        label: dataset.sources.length > 1 ? `${dataset.shortName}, ${source.label}` : dataset.shortName,
        source,
        units: dataset.vertical.units === 'm' ? 'm' : 'ft',
        mapUnits: source.nativeWkid === 26910 ? 'm' : 'ft',
        print: (value) => formatElevation(value, dataset.vertical.units),
        unprint: (text) => Number.parseFloat(text),
      });
    }
  }
  targets.push({
    id: BAY_FLOOR.source.id,
    label: BAY_FLOOR.displayName,
    source: BAY_FLOOR.source,
    units: 'm',
    mapUnits: 'degrees',
    print: (value) => formatBayFloor({ kind: 'value', value, nativeX: null, nativeY: null, nativeWkid: null }),
    // The app prints feet first. Convert the printed feet back to meters.
    unprint: (text) => Number.parseFloat(text) * 0.3048,
  });
  return targets;
}

/** Random points inside a coverage outline. Rejection sampling inside its bounding box. */
function randomPoints(coverage: CoverageRings, count: number): LonLat[] {
  const [west, south, east, north] = coverageBounds(coverage);
  const points: LonLat[] = [];
  let tries = 0;
  while (points.length < count && tries < count * 400) {
    tries += 1;
    const point = { lon: west + Math.random() * (east - west), lat: south + Math.random() * (north - south) };
    if (pointInCoverage(point, coverage)) points.push(point);
  }
  return points;
}

/** The NOAA model covers everything, so test it across the Bay and Delta box. */
const NOAA_TEST_BOX: CoverageRings = {
  rings: [[[-122.6, 37.45], [-122.6, 38.25], [-121.4, 38.25], [-121.4, 37.45], [-122.6, 37.45]]],
};

async function testPoint(target: Target, point: LonLat, signal: AbortSignal): Promise<PointResult> {
  const reasons: string[] = [];
  const wkid = target.source.nativeWkid;
  const native = wkid != null ? await projectToNative(point, wkid) : null;
  const mercator = lonLatToWebMercator(point);
  const mercatorGeometry = JSON.stringify({ x: mercator.x, y: mercator.y, spatialReference: { wkid: 102100 } });

  const unavailable: SampleOutcome = { kind: 'error', message: 'The browser could not project the point.' };
  const [a, b, c] = await Promise.all([
    native ? identifyOnce(target.source.url, `${native.x},${native.y}`, signal) : Promise.resolve(unavailable),
    identifyOnce(target.source.url, mercatorGeometry, signal),
    native && wkid != null ? getSampleAt(target.source.url, native.x, native.y, wkid, signal) : Promise.resolve(unavailable),
  ]);

  let verdict: Verdict = 'pass';
  const raise = (level: Verdict, reason: string) => {
    reasons.push(reason);
    const rank: Record<Verdict, number> = { pass: 0, note: 1, 'no-answer': 2, fail: 3 };
    if (rank[level] > rank[verdict]) verdict = level;
  };

  let routeDifference: number | null = null;
  let positionOffset: number | null = null;

  if (a.kind === 'error') {
    raise('no-answer', `The app's own request got no answer: ${a.message}`);
  } else {
    // Check C: same pixel, different server operation.
    if (c.kind === 'error') {
      reasons.push('Second reading route (getSamples) did not answer, so this point has one fewer check.');
    } else if (a.kind === 'value' && c.kind === 'value') {
      if (Math.abs(a.value - c.value) > SAME_PIXEL_TOLERANCE) {
        raise('fail', `Same spot read two ways gave ${a.value} and ${c.value}.`);
      }
    } else if ((a.kind === 'value') !== (c.kind === 'value')) {
      raise('fail', `Same spot read two ways: one returned a value, the other returned no data.`);
    }

    // Check B: different projection math.
    if (b.kind === 'error') {
      reasons.push('Second locating route (server projection) did not answer, so this point has one fewer check.');
    } else if (a.kind === 'value' && b.kind === 'value') {
      routeDifference = Math.abs(a.value - b.value);
      if (routeDifference > ROUTE_TOLERANCE) {
        raise('note', `The two projections landed on different ground: ${a.value} against ${b.value} ${target.units}.`);
      }
      if (native && b.nativeX != null && b.nativeY != null) {
        positionOffset = Math.hypot(b.nativeX - native.x, b.nativeY - native.y);
        // About 3 meters. A datum difference explains a meter or so, not more.
        const limit = target.mapUnits === 'm' ? 3 : target.mapUnits === 'ft' ? 10 : 0.00003;
        if (positionOffset > limit) {
          raise('note', `The two projections put the point ${positionOffset.toFixed(target.mapUnits === 'degrees' ? 6 : 1)} ${target.mapUnits} apart on the ground.`);
        }
      }
    } else if ((a.kind === 'value') !== (b.kind === 'value')) {
      raise('note', 'The two projections fell on opposite sides of a data edge.');
    }

    // Display check: the number the app would print must match the service value.
    if (a.kind === 'value') {
      const printed = target.print(a.value);
      const back = target.unprint(printed);
      const allowed = target.units === 'm' ? 0.02 : 0.0051;
      if (!Number.isFinite(back) || Math.abs(back - a.value) > allowed) {
        raise('fail', `The app would print "${printed}" for a service value of ${a.value}.`);
      }
    }

    if (c.kind === 'error' && b.kind === 'error') {
      raise('no-answer', 'Neither second route answered, so nothing confirms this point.');
    }
  }

  return { targetId: target.id, point, a, b, c, verdict, reasons, routeDifference, positionOffset };
}

function summarize(targets: Target[], results: PointResult[], skipped: Map<string, string>): TargetSummary[] {
  return targets.map((target) => {
    const mine = results.filter((result) => result.targetId === target.id);
    const routes = mine.map((result) => result.routeDifference).filter((value): value is number => value != null);
    const offsets = mine.map((result) => result.positionOffset).filter((value): value is number => value != null);
    return {
      targetId: target.id,
      label: target.label,
      units: target.units,
      mapUnits: target.mapUnits,
      skipped: skipped.get(target.id) ?? null,
      points: mine.length,
      pass: mine.filter((result) => result.verdict === 'pass').length,
      note: mine.filter((result) => result.verdict === 'note').length,
      fail: mine.filter((result) => result.verdict === 'fail').length,
      noAnswer: mine.filter((result) => result.verdict === 'no-answer').length,
      withValue: mine.filter((result) => result.a.kind === 'value').length,
      medianRouteDifference: median(routes),
      maxRouteDifference: routes.length ? Math.max(...routes) : null,
      medianPositionOffset: median(offsets),
      maxPositionOffset: offsets.length ? Math.max(...offsets) : null,
    };
  });
}

export async function runSelfTest(options: {
  pointsPerSurvey: number;
  coverage: Record<string, CoverageRings | 'none' | undefined>;
  signal: AbortSignal;
  onProgress(report: SelfTestReport, done: number, total: number): void;
}): Promise<SelfTestReport> {
  const targets = buildTargets();
  const skipped = new Map<string, string>();
  const jobs: { target: Target; point: LonLat }[] = [];

  for (const target of targets) {
    const outline = target.id === BAY_FLOOR.source.id ? NOAA_TEST_BOX : options.coverage[target.id];
    if (!outline || outline === 'none') {
      skipped.set(target.id, 'No coverage outline loaded, so the test had nowhere to pick points. Wait for the map to finish loading and run again.');
      continue;
    }
    for (const point of randomPoints(outline, options.pointsPerSurvey)) jobs.push({ target, point });
  }
  // Mix the order so no one service takes all the requests at once.
  jobs.sort(() => Math.random() - 0.5);

  const report: SelfTestReport = {
    startedAt: new Date().toISOString(),
    finishedAt: null,
    pointsPerSurvey: options.pointsPerSurvey,
    checks: 0,
    results: [],
    summaries: summarize(targets, [], skipped),
    stopped: false,
  };

  let next = 0;
  const worker = async () => {
    while (next < jobs.length && !options.signal.aborted) {
      const job = jobs[next];
      next += 1;
      try {
        const result = await testPoint(job.target, job.point, options.signal);
        report.results.push(result);
        // Count the comparisons actually made at this point.
        report.checks += [result.c.kind !== 'error', result.b.kind !== 'error', result.a.kind === 'value'].filter(Boolean).length;
      } catch {
        return; // cancelled
      }
      report.summaries = summarize(targets, report.results, skipped);
      options.onProgress(report, report.results.length, jobs.length);
    }
  };
  // Four at a time keeps the load on the government servers light.
  await Promise.all([worker(), worker(), worker(), worker()]);

  report.stopped = options.signal.aborted;
  report.finishedAt = new Date().toISOString();
  report.summaries = summarize(targets, report.results, skipped);
  options.onProgress(report, report.results.length, jobs.length);
  return report;
}

function outcomeText(outcome: SampleOutcome): string {
  return outcome.kind === 'value' ? String(outcome.value) : outcome.kind === 'error' ? `no answer (${outcome.message})` : 'no data';
}

/** Plain-text report the user can copy and send. */
export function reportText(report: SelfTestReport, version: string): string {
  const lines = [
    `Elevation Explorer accuracy test, app version ${version}`,
    `Started ${report.startedAt}. ${report.finishedAt ? `Finished ${report.finishedAt}.` : 'Still running.'}${report.stopped ? ' Stopped early.' : ''}`,
    `Points tested: ${report.results.length}. Comparisons made: ${report.checks}.`,
    '',
  ];
  for (const summary of report.summaries) {
    if (summary.skipped) {
      lines.push(`${summary.label}: SKIPPED. ${summary.skipped}`);
      continue;
    }
    const fmt = (value: number | null, digits: number) => (value == null ? 'n/a' : value.toFixed(digits));
    lines.push(
      `${summary.label}: ${summary.points} points, ${summary.withValue} with a value. Pass ${summary.pass}, note ${summary.note}, fail ${summary.fail}, no answer ${summary.noAnswer}. ` +
        `Difference between projections: median ${fmt(summary.medianRouteDifference, 3)}, max ${fmt(summary.maxRouteDifference, 3)} ${summary.units}. ` +
        `Position offset: median ${fmt(summary.medianPositionOffset, summary.mapUnits === 'degrees' ? 7 : 2)}, max ${fmt(summary.maxPositionOffset, summary.mapUnits === 'degrees' ? 7 : 2)} ${summary.mapUnits}.`,
    );
  }
  const problems = report.results.filter((result) => result.verdict !== 'pass');
  if (problems.length) {
    lines.push('', `Points that did not pass cleanly (${problems.length}, first 60 shown):`);
    for (const result of problems.slice(0, 60)) {
      lines.push(
        `[${result.verdict.toUpperCase()}] ${result.targetId} at ${result.point.lat.toFixed(6)}, ${result.point.lon.toFixed(6)}: ` +
          `app path ${outcomeText(result.a)}; server projection ${outcomeText(result.b)}; getSamples ${outcomeText(result.c)}. ${result.reasons.join(' ')}`,
      );
    }
  }
  lines.push('', 'This test checks that a click returns the right number from the right spot. It does not check the surveys themselves.');
  return lines.join('\n');
}

/** For the NOAA model the printed value is feet; expose the conversion for the dialog. */
export { metersToFeet };
