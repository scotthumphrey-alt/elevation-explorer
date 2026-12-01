/** Shared data structures. Keep interface logic out of this file. */

export type DatasetStatus =
  | 'available'
  | 'available-with-limitations'
  | 'pending-verification'
  | 'unavailable';

export const STATUS_LABEL: Record<DatasetStatus, string> = {
  available: 'Available',
  'available-with-limitations': 'Available with limitations',
  'pending-verification': 'Pending verification',
  unavailable: 'Unavailable',
};

export type CheckResult = 'passed' | 'failed' | 'not-tested';

/** One government-hosted image service. A dataset can span several. */
export interface ServiceSource {
  id: string;
  label: string;
  url: string;
  serviceType: 'ArcGIS ImageServer';
  /** Well-known ID the service reports for its native coordinate system. */
  nativeWkid: number | null;
  nativeCrsName: string;
}

export interface VerticalReference {
  /** null means the publisher's service description does not state it. */
  datum: string | null;
  geoid: string | null;
  /** 'ftUS' = US survey foot. null means not stated. */
  units: 'ftUS' | 'ft' | 'm' | null;
  unitsNote?: string;
}

/** What was checked before the dataset went into the registry, and how. */
export interface VerificationRecord {
  date: string;
  metadata: CheckResult;
  serverRendering: CheckResult;
  elevationSampling: CheckResult;
  browserRendering: CheckResult;
  crossOrigin: CheckResult;
  notes: string;
}

export interface ElevationDataset {
  id: string;
  displayName: string;
  shortName: string;
  description: string;
  sourceOrganization: string;
  sources: ServiceSource[];

  /** ISO dates of data collection. Never the publication date. */
  surveyStart: string | null;
  surveyEnd: string | null;
  surveyLabel: string;
  /** ISO date the service was published or republished, when known. */
  publicationDate: string | null;
  publicationNote?: string;

  geographicCoverage: string;
  horizontalReference: string;
  referenceEpoch: string | null;
  vertical: VerticalReference;
  horizontalUnits: string;
  gridResolution: string;
  surfaceType: 'DEM (bare earth)' | 'DSM' | 'Not stated';
  hydroflattened: 'yes' | 'no' | 'not stated';

  metadataUrl: string | null;
  attribution: string;

  status: DatasetStatus;
  canDisplayImagery: boolean;
  canQueryElevation: boolean;
  canCompareVisually: boolean;
  /** Stays false until vertical references are reconciled. See utils/compatibility.ts. */
  canCompareNumerically: boolean;
  supportedOperations: string[];
  knownLimitations: string[];
  verification: VerificationRecord | null;
}

export type ComparisonMode = 'single' | 'switch' | 'side' | 'swipe';
export type DisplayStyle = 'color' | 'gray' | 'hillshade';

export interface LonLat {
  lon: number;
  lat: number;
}

/** Outcome of sampling one service at one point. */
export type SampleOutcome =
  | { kind: 'value'; value: number; nativeX: number | null; nativeY: number | null; nativeWkid: number | null }
  | { kind: 'nodata' }
  | { kind: 'outside' }
  | { kind: 'error'; message: string };

export interface DatasetSample {
  datasetId: string;
  /** Per-service outcomes, in registry order. */
  bySource: { sourceId: string; outcome: SampleOutcome }[];
  /** First valid value across the dataset's services, if any. */
  value: number | null;
  valueSourceId: string | null;
  /** 'pending' means the request is still running. */
  summary: 'pending' | 'value' | 'nodata' | 'outside' | 'error';
  message?: string;
}

/** Live health of a service as seen from this browser, this session. */
export interface ServiceHealth {
  state: 'checking' | 'ok' | 'error';
  message?: string;
  /** Selected fields from the live service metadata. Treat as untrusted text. */
  live?: {
    pixelSizeX: number | null;
    pixelSizeY: number | null;
    wkid: number | null;
    latestWkid: number | null;
    minValue: number | null;
    maxValue: number | null;
    copyrightText: string | null;
    currentVersion: string | null;
  };
}

/** Which NOAA model tile answered a click. Untrusted text from the service. */
export interface NoaaTile {
  name: string | null;
  verticalDatum: string | null;
  cellArcSeconds: number | null;
  completedYear: number | null;
}

/** One reading from the NOAA coastal model. */
export interface NoaaSample {
  outcome: SampleOutcome;
  tile: NoaaTile | null;
}

export interface CoverageRings {
  /** Rings in longitude/latitude (WGS84), as returned by queryBoundary. */
  rings: number[][][];
}
