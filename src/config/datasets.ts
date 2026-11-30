/**
 * DATASET REGISTRY
 *
 * Every elevation dataset the application knows about lives here.
 * Add a new survey by adding one entry. Do not put service URLs anywhere else.
 *
 * Rules that protect the science:
 *  - surveyStart / surveyEnd are DATA COLLECTION dates. Never use a
 *    publication or republication date as a survey date.
 *  - canCompareNumerically stays false until the vertical reference
 *    (datum AND geoid model) is confirmed compatible with the other dataset.
 *  - Record what was actually tested in "verification". Do not mark a check
 *    "passed" unless someone ran it.
 */
import type { ElevationDataset } from '../types';

const DWR = 'https://gis.water.ca.gov/arcgisimg/rest/services/elevation';
const CHECK_DATE = '2026-11-22';

export const DATASETS: ElevationDataset[] = [
  {
    id: 'sfbay-delta-2025',
    displayName: '2025 San Francisco Bay and Delta',
    shortName: '2025 Bay and Delta',
    description:
      'Regional LiDAR survey of San Francisco Bay and the Sacramento-San Joaquin Delta. USGS Quality Level 1. Hydroflattened bare-earth DEM. Published as two image services, one per State Plane zone, shown here as one dataset.',
    sourceOrganization: 'California Department of Water Resources (DWR), with SFEI, Delta Stewardship Council, Delta Conservancy. Collected by NV5 and Guida.',
    sources: [
      {
        id: 'sfbay-delta-2025-z2',
        label: 'Zone 2 service',
        url: `${DWR}/SFBay_Delta_Zone2_Hydroflattened_2025_LIDAR/ImageServer`,
        serviceType: 'ArcGIS ImageServer',
        nativeWkid: 103004,
        nativeCrsName: 'NAD83(2011) California State Plane Zone 2, US survey feet (WKID 103004 / 6418)',
      },
      {
        id: 'sfbay-delta-2025-z3',
        label: 'Zone 3 service',
        url: `${DWR}/SFBay_Delta_Zone3_Hydroflattened_2025_LIDAR/ImageServer`,
        serviceType: 'ArcGIS ImageServer',
        nativeWkid: 103005,
        nativeCrsName: 'NAD83(2011) California State Plane Zone 3, US survey feet (WKID 103005 / 6420)',
      },
    ],
    surveyStart: '2025-08-22',
    surveyEnd: '2025-10-06',
    surveyLabel: 'Aug 22 - Oct 6, 2025',
    publicationDate: null,
    geographicCoverage: 'San Francisco Bay and Sacramento-San Joaquin Delta, about 1,988 square miles combined.',
    horizontalReference: 'NAD83(2011), California Coordinate System 1983, Zones 2 and 3',
    referenceEpoch: '2025.00',
    vertical: { datum: 'NAVD88', geoid: 'GEOID18', units: 'ftUS' },
    horizontalUnits: 'US survey feet',
    gridResolution: '1 ft',
    surfaceType: 'DEM (bare earth)',
    hydroflattened: 'yes',
    metadataUrl: `${DWR}/SFBay_Delta_Zone3_Hydroflattened_2025_LIDAR/ImageServer`,
    attribution: 'CA DWR, SFEI, DSC, NV5 & Guida',
    status: 'available-with-limitations',
    canDisplayImagery: true,
    canQueryElevation: true,
    canCompareVisually: true,
    canCompareNumerically: false,
    supportedOperations: ['Export Image', 'Identify', 'Get Samples', 'Query Boundary', 'Compute Histograms'],
    knownLimitations: [
      'Over water, this survey shows a flat water surface. It does not show the bottom. Do not read a value over water as a depth.',
      'The app shows this survey\'s elevations but does not subtract older surveys from it yet. The surveys measure height from slightly different zero points, so a simple subtraction could show change that did not happen.',
    ],
    verification: {
      date: CHECK_DATE,
      metadata: 'passed',
      serverRendering: 'passed',
      elevationSampling: 'passed',
      browserRendering: 'passed',
      crossOrigin: 'passed',
      notes:
        'Both services returned metadata. Zone 3 exportImage rendered in native and Web Mercator coordinates. Identify returned -14.36 ft (Zone 3, Bouldin Island) and -1.38 ft (Zone 2, Suisun area) using native coordinates. Identify with Web Mercator input was not tested on these two services. 2026-11-29: the sponsor confirmed the map displays in a browser from the GitHub Pages site. Click sampling returned no value in that test, so the app now sends native coordinates first.',
    },
  },
  {
    id: 'sacdelta-2017',
    displayName: '2017-2018 Sacramento Delta',
    shortName: '2017-18 Delta',
    description:
      'USGS 2017 Sacramento Delta LiDAR project, collected by Woolpert. Bare-earth DEM mosaic at 0.5 meter grid spacing.',
    sourceOrganization: 'California DWR, USGS. Collected by Woolpert.',
    sources: [
      {
        id: 'sacdelta-2017',
        label: 'Delta 2017-18 service',
        url: `${DWR}/SacDelta_Lidar_201712/ImageServer`,
        serviceType: 'ArcGIS ImageServer',
        nativeWkid: 26910,
        nativeCrsName: 'NAD83 UTM Zone 10N, meters (WKID 26910 as published)',
      },
    ],
    surveyStart: '2017-12-09',
    surveyEnd: '2018-01-21',
    surveyLabel: 'Dec 9, 2017 - Jan 21, 2018',
    publicationDate: '2020-03-10',
    publicationNote:
      'DWR republished the service on March 10, 2020 to fix a horizontal datum label that shifted the data in some GIS software. This is a publication date. No survey took place in 2020.',
    geographicCoverage: 'Sacramento-San Joaquin Delta, about 1,312 square miles.',
    horizontalReference:
      'Source data: NAD83(NSRS2007) UTM Zone 10N (EPSG 3717). Published service: tiles restamped as plain NAD83 (WKID 26910).',
    referenceEpoch: '2017 (per service description, not the USGS 2011 epoch)',
    vertical: { datum: 'NAVD88', geoid: 'GEOID12B', units: 'ftUS' },
    horizontalUnits: 'meters',
    gridResolution: '0.5 m',
    surfaceType: 'DEM (bare earth)',
    hydroflattened: 'not stated',
    metadataUrl: `${DWR}/SacDelta_Lidar_201712/ImageServer`,
    attribution: 'California DWR, USGS, Woolpert',
    status: 'available-with-limitations',
    canDisplayImagery: true,
    canQueryElevation: true,
    canCompareVisually: true,
    canCompareNumerically: false,
    supportedOperations: ['Export Image', 'Identify', 'Get Samples', 'Query Boundary', 'Compute Histograms'],
    knownLimitations: [
      'This survey and the 2025 survey measure height from slightly different zero points (geoid models GEOID12B and GEOID18). The app shows both elevations but does not subtract them until a surveyor approves a correction.',
      'Map distances in this survey are in meters. Elevations are in feet.',
    ],
    verification: {
      date: CHECK_DATE,
      metadata: 'passed',
      serverRendering: 'passed',
      elevationSampling: 'passed',
      browserRendering: 'not-tested',
      crossOrigin: 'not-tested',
      notes:
        'exportImage rendered in Web Mercator. Identify with Web Mercator input returned -17.88 ft on Bouldin Island, matching the separate 2017 Bouldin Island service (-17.8843 ft) at the same point.',
    },
  },
  {
    id: 'sacdelta-2007',
    displayName: '2007 Sacramento Delta',
    shortName: '2007 Delta',
    description:
      'DWR Delta LiDAR flown January-February 2007, with reflights February-March 2008. Covers the Delta, Suisun Marsh and Los Vaqueros Reservoir. 1 meter bare-earth DEM.',
    sourceOrganization: 'California DWR. URS Corporation, Fugro EarthData.',
    sources: [
      {
        id: 'sacdelta-2007',
        label: 'Delta 2007 service',
        url: `${DWR}/SacDelta_LiDAR_DEM_2007/ImageServer`,
        serviceType: 'ArcGIS ImageServer',
        nativeWkid: 26910,
        nativeCrsName: 'NAD83 UTM Zone 10N, meters (WKID 26910)',
      },
    ],
    surveyStart: '2007-01-01',
    surveyEnd: '2008-03-31',
    surveyLabel: 'Jan-Feb 2007, reflights Feb-Mar 2008',
    publicationDate: null,
    geographicCoverage: 'Sacramento-San Joaquin Delta, Suisun Marsh, Los Vaqueros Reservoir. About 1,646 square miles.',
    horizontalReference: 'NAD83 UTM Zone 10N',
    referenceEpoch: null,
    vertical: { datum: 'NAVD88', geoid: null, units: 'ft', unitsNote: 'Service description says "feet" without naming the foot definition.' },
    horizontalUnits: 'meters',
    gridResolution: '1 m',
    surfaceType: 'DEM (bare earth)',
    hydroflattened: 'not stated',
    metadataUrl: `${DWR}/SacDelta_LiDAR_DEM_2007/ImageServer`,
    attribution: 'California Department of Water Resources, URS Corporation, Fugro EarthData',
    status: 'available-with-limitations',
    canDisplayImagery: true,
    canQueryElevation: true,
    canCompareVisually: true,
    canCompareNumerically: false,
    supportedOperations: ['Export Image', 'Identify', 'Get Samples', 'Query Boundary', 'Compute Histograms'],
    knownLimitations: [
      'DWR does not say which zero point (geoid model) this survey uses. The app shows its elevations but does not subtract it from other surveys.',
      'DWR publishes the survey months, not the exact days.',
      'This survey has gaps. A spot inside its outline can still have no data, for example on Bouldin Island.',
      'Stated accuracy: 95 percent of elevations fall within 0.6 ft of the true height.',
    ],
    verification: {
      date: CHECK_DATE,
      metadata: 'passed',
      serverRendering: 'passed',
      elevationSampling: 'passed',
      browserRendering: 'not-tested',
      crossOrigin: 'not-tested',
      notes:
        'exportImage rendered in Web Mercator. Identify with Web Mercator input returned -12.1686 ft on Sherman Island and NoData at two points on Bouldin Island.',
    },
  },
  {
    id: 'suisun-2018',
    displayName: '2018 Suisun Marsh',
    shortName: '2018 Suisun Marsh',
    description: 'DWR LiDAR of Suisun Marsh flown September 13-14, 2018 by Towill. Bare-earth DEM with hydro breaklines.',
    sourceOrganization: 'California DWR, Division of Engineering, Geodetic Branch. Collected by Towill.',
    sources: [
      {
        id: 'suisun-2018',
        label: 'Suisun Marsh 2018 service',
        url: `${DWR}/SuisunMarsh_2018/ImageServer`,
        serviceType: 'ArcGIS ImageServer',
        nativeWkid: 102642,
        nativeCrsName: 'NAD83 California State Plane Zone 2, US survey feet (WKID 102642 / 2226)',
      },
    ],
    surveyStart: '2018-09-13',
    surveyEnd: '2018-09-14',
    surveyLabel: 'Sep 13-14, 2018',
    publicationDate: '2019-03-25',
    publicationNote: 'Service republished March 25, 2019. This is a publication date, not a survey date.',
    geographicCoverage: 'Suisun Marsh, Solano County.',
    horizontalReference: 'NAD83 (CORS, 2011 realization), California Coordinate System 1983 Zone 2',
    referenceEpoch: '2010.0',
    vertical: { datum: 'NAVD88', geoid: null, units: 'ftUS', unitsNote: 'Horizontal units are stated as US survey feet. Elevation units are assumed to match.' },
    horizontalUnits: 'US survey feet',
    gridResolution: '1 ft (pixel size 1.0 in service units)',
    surfaceType: 'DEM (bare earth)',
    hydroflattened: 'not stated',
    metadataUrl: `${DWR}/SuisunMarsh_2018/ImageServer`,
    attribution: 'DWR Division of Engineering Geodetic Branch',
    status: 'available-with-limitations',
    canDisplayImagery: true,
    canQueryElevation: true,
    canCompareVisually: true,
    canCompareNumerically: false,
    supportedOperations: ['Export Image', 'Identify', 'Get Samples', 'Query Boundary', 'Compute Histograms'],
    knownLimitations: [
      'DWR does not say which zero point (geoid model) this survey uses. The app shows its elevations but does not subtract it from other surveys.',
      'Streams wider than 100 ft and ponds larger than 25 acres show as flat water, not ground.',
    ],
    verification: {
      date: CHECK_DATE,
      metadata: 'passed',
      serverRendering: 'not-tested',
      elevationSampling: 'passed',
      browserRendering: 'not-tested',
      crossOrigin: 'not-tested',
      notes: 'Identify returned 3.11 ft at a native-coordinate test point. queryBoundary returned a detailed footprint polygon.',
    },
  },
  {
    id: 'bouldin-2017',
    displayName: '2017 Bouldin Island',
    shortName: '2017 Bouldin Island',
    description: 'DWR topographic mapping of Bouldin Island. LiDAR flown November 30, 2017.',
    sourceOrganization: 'California DWR, Division of Engineering, Geodetic Branch. Control by Towill.',
    sources: [
      {
        id: 'bouldin-2017',
        label: 'Bouldin Island 2017 service',
        url: `${DWR}/Bouldin_Island_DEM_20171130/ImageServer`,
        serviceType: 'ArcGIS ImageServer',
        nativeWkid: 102643,
        nativeCrsName: 'NAD83 California State Plane Zone 3, US survey feet (WKID 102643 / 2227)',
      },
    ],
    surveyStart: '2017-11-30',
    surveyEnd: '2017-11-30',
    surveyLabel: 'Nov 30, 2017',
    publicationDate: '2018-06-13',
    publicationNote: 'Published June 13, 2018. This is a publication date, not a survey date.',
    geographicCoverage: 'Bouldin Island, San Joaquin County. Topographic mapping covers about 1,850 acres near the island center.',
    horizontalReference: 'Service reports NAD83 California State Plane Zone 3. The description does not name the datum realization.',
    referenceEpoch: null,
    vertical: {
      datum: null,
      geoid: null,
      units: null,
      unitsNote: 'Not stated by the publisher. Sampled values match the 2017-18 Delta survey in feet at the same point.',
    },
    horizontalUnits: 'US survey feet (per coordinate system)',
    gridResolution: 'Pixel size 1.0 in service units (units not stated)',
    surfaceType: 'Not stated',
    hydroflattened: 'not stated',
    metadataUrl: `${DWR}/Bouldin_Island_DEM_20171130/ImageServer`,
    attribution: 'DWR Division of Engineering Geodetic Branch',
    status: 'available-with-limitations',
    canDisplayImagery: true,
    canQueryElevation: true,
    canCompareVisually: true,
    canCompareNumerically: false,
    supportedOperations: ['Export Image', 'Identify', 'Get Samples', 'Query Boundary', 'Compute Histograms'],
    knownLimitations: [
      'DWR does not state the height reference or the units for this survey. The numbers match the 2017-18 Delta survey in feet, but treat them as unconfirmed.',
      'Covers one island only.',
    ],
    verification: {
      date: CHECK_DATE,
      metadata: 'passed',
      serverRendering: 'passed',
      elevationSampling: 'passed',
      browserRendering: 'not-tested',
      crossOrigin: 'not-tested',
      notes: 'exportImage rendered in Web Mercator. Identify with Web Mercator input returned -17.8843.',
    },
  },
  {
    id: 'noaa-sfbay-2010',
    displayName: '2010-2011 San Francisco Bay (NOAA)',
    shortName: '2010-11 SF Bay',
    description:
      'Earlier regional LiDAR listed through NOAA Digital Coast. No public ArcGIS image service is confirmed for it, so the app cannot display it.',
    sourceOrganization: 'NOAA Office for Coastal Management (data discovery)',
    sources: [],
    surveyStart: null,
    surveyEnd: null,
    surveyLabel: '2010-2011 (exact dates not confirmed)',
    publicationDate: null,
    geographicCoverage: 'San Francisco Bay shoreline (not confirmed).',
    horizontalReference: 'Not confirmed',
    referenceEpoch: null,
    vertical: { datum: null, geoid: null, units: null },
    horizontalUnits: 'Not confirmed',
    gridResolution: 'Not confirmed',
    surfaceType: 'Not stated',
    hydroflattened: 'not stated',
    metadataUrl: 'https://coast.noaa.gov/dataviewer/',
    attribution: 'NOAA',
    status: 'unavailable',
    canDisplayImagery: false,
    canQueryElevation: false,
    canCompareVisually: false,
    canCompareNumerically: false,
    supportedOperations: [],
    knownLimitations: [
      'Future integration candidate. No hosted image service found.',
      'Downloadable DEMs alone do not fit this project: the app hosts no elevation data.',
    ],
    verification: null,
  },
];

export const DEFAULT_MODERN_ID = 'sfbay-delta-2025';
export const DEFAULT_HISTORICAL_ID = 'sacdelta-2017';

export function getDataset(id: string | null | undefined): ElevationDataset | undefined {
  return DATASETS.find((d) => d.id === id);
}

/** Datasets a user may select for display. */
export function selectableDatasets(): ElevationDataset[] {
  return DATASETS.filter((d) => d.status !== 'unavailable' && d.canDisplayImagery && d.sources.length > 0);
}
