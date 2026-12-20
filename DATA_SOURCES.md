# Data Sources

All facts below come from each service's own REST metadata, retrieved
November 22, 2026. The registry in `src/config/datasets.ts` holds the same
facts in code.

Directory: https://gis.water.ca.gov/arcgisimg/rest/services/elevation
(15 image services listed on the check date).

## Enabled elevation surveys

### 2025 San Francisco Bay and Delta (two services, shown as one dataset)

- Zone 2: `.../elevation/SFBay_Delta_Zone2_Hydroflattened_2025_LIDAR/ImageServer`
- Zone 3: `.../elevation/SFBay_Delta_Zone3_Hydroflattened_2025_LIDAR/ImageServer`
- Source: California DWR with Delta Stewardship Council, Delta Conservancy, SFEI. Collected by NV5 and Guida.
- Data collected: August 22 to October 6, 2025 (24 lifts)
- Coverage: about 1,988 square miles. USGS 3DEP Quality Level 1.
- Grid: 1 ft. Pixel type: 32-bit float. Hydroflattened.
- Horizontal: NAD83(2011), epoch 2025.00, California State Plane Zone 2 (WKID 103004 / 6418) and Zone 3 (WKID 103005 / 6420), US survey feet
- Vertical: NAVD88 using GEOID18, US survey feet
- Attribution: CA DWR, SFEI, DSC, NV5 & Guida

### 2017-2018 Sacramento Delta

- `.../elevation/SacDelta_Lidar_201712/ImageServer`
- Source: USGS 2017 Sacramento Delta LiDAR project, collected by Woolpert. Served by DWR.
- Data collected: December 9, 2017 to January 21, 2018
- Service republished: March 10, 2020, to fix a horizontal datum label. This is not a survey date.
- Coverage: about 1,312 square miles
- Grid: 0.5 m bare earth
- Horizontal: source data NAD83(NSRS2007) UTM Zone 10N (EPSG 3717), 2017 epoch. The service publishes tiles restamped as plain NAD83 (WKID 26910). Meters.
- Vertical: NAVD88 using GEOID12B, US survey feet
- Accuracy checks reported: 35 control points, 143 independent checkpoints
- Attribution: California DWR, USGS, Woolpert

### 2007 Sacramento Delta

- `.../elevation/SacDelta_LiDAR_DEM_2007/ImageServer`
- Source: DWR. URS Corporation, Fugro EarthData, Airborne 1, Towill.
- Data collected: January-February 2007. Reflights February-March 2008. Exact days not published.
- Coverage: Delta, Suisun Marsh, Los Vaqueros Reservoir. About 1,646 square miles.
- Grid: 1 m bare earth
- Horizontal: NAD83 UTM Zone 10N (WKID 26910), meters
- Vertical: NAVD88, feet. Geoid model not stated.
- Published accuracy: vertical 0.6 ft at 95 percent. Horizontal 1.0 ft (1 sigma).
- Note: returned NoData at two test points on Bouldin Island.

### 2018 Suisun Marsh

- `.../elevation/SuisunMarsh_2018/ImageServer`
- Source: DWR Division of Engineering, Geodetic Branch. Collected by Towill.
- Data collected: September 13-14, 2018
- Service republished: March 25, 2019. Not a survey date.
- Horizontal: NAD83 (CORS, 2011 realization), epoch 2010.0, California State Plane Zone 2 (WKID 102642 / 2226), US survey feet
- Vertical: NAVD88. Geoid model not stated.
- Grid: pixel size 1.0 in service units

### 2017 Bouldin Island

- `.../elevation/Bouldin_Island_DEM_20171130/ImageServer`
- Source: DWR Division of Engineering, Geodetic Branch. Control by Towill.
- Data collected: November 30, 2017
- Service published: June 13, 2018. Not a survey date.
- Horizontal: service reports NAD83 California State Plane Zone 3 (WKID 102643 / 2227)
- Vertical datum, geoid model and elevation units: not stated by the publisher
- Coverage: one island

### 2018-2019 Marin County (bare earth and surface)

- Directory: https://gis.marinpublic.com/arcgis/rest/services/LIDAR
- Bare earth: `.../LIDAR/DEM_Harn/ImageServer` (item name MarinMap.DBO.DEM_2018_2019)
- Surface (trees, buildings): `.../LIDAR/DSM_Harn/ImageServer`
- Source: Marin County (MarinMap). Flown for the Marin County fine-scale
  vegetation map (Tamalpais Lands Collaborative / One Tam and partners).
- Data collected: winter 2018-2019. Metadata purpose reads "Digital Elevation
  Model DEM for 2018/19 LIDAR". CDFW's vegetation map metadata (ds2960) says
  "obtained countywide in the early winter of 2019". Exact days not published.
- Processing dates in the metadata: mosaic January 29, 2020; metadata updated
  May 20, 2022. Not survey dates.
- Grid: 1.5 ft. Pixel type: 32-bit float.
- Horizontal: NAD83(HARN) California State Plane Zone 3 (WKID 2872), US survey feet
- Vertical: datum and geoid not stated. Values are in feet (about 2,536 ft
  sampled near Mount Tamalpais East Peak).
- queryBoundary returns only a bounding rectangle, so the app draws a
  rectangle as the outline (lon -123.051 to -122.402, lat 37.795 to 38.338).
- Other services in the folder not enabled: contours, hillshade, slope,
  intensity, canopy cover and canopy height (2019, 3 ft), vegetation life
  form, and a LIDAR_Export geoprocessing tool. They are not elevation
  surveys or duplicate the DEM.

## Support layer: NOAA bay floor

- `https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer`
- Source: NOAA National Centers for Environmental Information
- In the Bay the service returns tile `ncei19_n38x00_w122x50_2022v1`:
  NAVD 88, 1/9 arc-second (about 3 m), completed October 3, 2022.
  A compiled model from soundings and surveys of many dates.
- Values in meters (per NCEI practice; the service states no units).
- Checked 2026-11-30, server side: identify with longitude/latitude
  returned -7.67833 in mid-bay and 2.99678 at the Ferry Building.
- Not checked: in-browser display, the Mask function, cross-origin access.
- Not a chart depth. Not for navigation.

## Live observations: NOAA CO-OPS and PORTS

- Station lists: `https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=...`
- Observations: `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter`
- Products used: water_level (NAVD and MLLW), currents, air_gap, wind,
  air_pressure, air_temperature, water_temperature, visibility
- Readings are preliminary until NOAA verifies them.
- Checked 2026-11-30: metadata API documentation only. No live call has
  run for this project yet.

## Listed but not enabled

### 2010-2011 San Francisco Bay LiDAR (NOAA)

- Discovery: https://coast.noaa.gov/dataviewer/
- No public ArcGIS image service confirmed. The registry lists it as Unavailable.
- Downloadable DEMs alone do not fit this project. The app hosts no data.

### 2020 Baylands Habitat Map

- A habitat classification, not an elevation survey. Not used. Never use it
  to compute elevation change.

## Other DWR elevation services seen in the directory (not evaluated)

CA_NoCAL_Wildfires_B5a_2018, CA_SoCal_Wildfires_B1_2018,
FeatherSacRiver_DEM_2019, Oroville_DEM_2015, Patterson_2019_Topobathy,
SanJoaquinValley_Zone3_2021_LIDAR, SanJoaquinValley_Zone4_2021_LIDAR,
SanJoaquinValley_Zone5_2021_LIDAR, swp_2016_lidar.

`SanJoaquinValley_Zone3_2021_LIDAR` may overlap the south Delta. Worth a
look as a future comparison survey.

## Candidate surveys found November 29, 2026 (not yet verified or enabled)

Hosted image services (fit this project if they pass the checks):

- Sonoma County 2022 hydro-flattened bare-earth DEM. Elevations in feet.
  The publisher notes its vertical system differs from Sonoma's 2013 data.
  https://socogis.sonomacounty.ca.gov/image2/rest/services/Rasters/Lidar_HydroFlat_BareEarth_DEM_2022_WM/ImageServer
- Sonoma Water 2021 bare-earth DEMs for Sonoma Creek and the Russian River.
  https://socogis.sonomacounty.ca.gov/image/rest/services/SCWAPublic
- USGS 3DEP Bare Earth DEM dynamic service. Nationwide. Blends many surveys
  of different dates and resolutions, so one click has no single survey
  date. Useful as a gap filler, weak for change over time.
  https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer
- DWR San Joaquin Valley 2021 LiDAR, Zone 3. May reach the south Delta.

Surveys that exist but have no confirmed hosted image service (download
only through NOAA Digital Coast or USGS):

- Alameda County 2019-2021 (USGS 3DEP, QL1 and QL0)
- Contra Costa 2022 (USGS, 0.5 m DEM, about 163 square miles, east county)
- Santa Clara County 2020
- USGS 1 m topobathymetric DEM of San Francisco Bay

## Supporting resources

- NOAA Digital Coast: https://coast.noaa.gov/
- NOAA Tides and Currents: https://tidesandcurrents.noaa.gov/
- San Francisco Estuary Wetlands Regional Monitoring Program: https://data.wrmp.org
- ArcGIS Maps SDK for JavaScript: https://developers.arcgis.com/javascript/latest/

## Background maps

- USGS The National Map: USGSTopo and USGSImageryOnly (government hosted)
- Esri: World Light Gray Base, World Street Map, World Imagery. Free to view
  with attribution. Review Esri terms before heavy production use.

## Service validation log, November 22, 2026

Run from a server-side fetch tool, not from a desktop browser.

| Check | Result |
| --- | --- |
| Metadata for all six DWR services | Retrieved |
| exportImage, Zone 3 2025, native coordinates | Image returned |
| exportImage in Web Mercator: Zone 3 2025, Delta 2017-18, Delta 2007, Bouldin 2017 | Image returned |
| identify, Zone 3 2025, native point on Bouldin Island | -14.3577 |
| identify, Zone 2 2025, native point near Suisun | -1.37795 |
| identify, Suisun 2018, same native point | 3.11 |
| identify, Bouldin 2017, native point | -14.0777 |
| identify with Web Mercator point, Delta 2017-18 (Bouldin Island) | -17.88 |
| identify with Web Mercator point, Bouldin 2017 (same point) | -17.8843 |
| identify with Web Mercator point, Delta 2007 (Sherman Island) | -12.1686 |
| identify with Web Mercator point, Delta 2007 (Bouldin Island, two points) | NoData |
| identify with longitude/latitude (WKID 4326) point | Error 400, "Transformation is unavailable for the current image" |
| queryBoundary, Suisun 2018 | Detailed footprint polygon, 38 vertices |

Not tested: cross-origin (CORS) headers, in-browser imagery rendering,
identify with a Web Mercator point on the two 2025 services, queryBoundary
on services other than Suisun, rate limits (none documented in metadata).

The two 2017 surveys agree to 0.004 ft at the same Web Mercator point.
That supports the sampling path. It does not validate any cross-survey
difference.

## Service validation log, December 20, 2026 (Marin County)

Run from a server-side fetch tool, not from a desktop browser.

| Check | Result |
| --- | --- |
| Metadata, DEM_Harn and DSM_Harn | Retrieved. WKID 2872, 1.5 ft, F32, ArcGIS 10.91 |
| exportImage, DEM, Web Mercator, 256 px | PNG returned |
| identify, DEM, native point (5980000, 2180000) | 4.96043 |
| identify, DEM, Web Mercator point near Mt Tamalpais East Peak | 2536.29 |
| identify, DSM, same point | 2543.19 |
| queryBoundary, DEM | Extent only, no polygon |

Not tested: CORS headers, in-browser rendering, getSamples.

