# Technical Decisions

## 1. Static site, no backend

React, TypeScript and Vite build to plain files. Every data request goes
from the user's browser straight to a government service. No proxy.

## 2. ArcGIS Maps SDK 5.2 through the `@arcgis/core` package

Installed from npm with ES module imports. The SDK loads its support files
(fonts, text, workers) from Esri's CDN, js.arcgis.com. To remove that
dependency, copy `node_modules/@arcgis/core/assets` (about 88 MB) to the
web host and set `config.assetsPath`.

The app uses the SDK's Swipe and ScaleBar widgets. Esri is moving widgets
to web components. Plan to move to the `arcgis-swipe` component before
Esri retires the widget classes.

## 3. Elevation drawn in the browser from real values, fixed scale

Each elevation layer requests LERC data for the visible area only. LERC
carries actual elevation numbers. The browser colors them with one fixed
range (for example -10 to 30 ft) and one color ramp shared by every survey.
Automatic contrast adjustment is off. A color means the same elevation in
every survey year.

The services publish no server raster functions other than "None", so
server-side hillshade is not available. Hillshade is computed in the
browser from the same LERC values, with 3x vertical exaggeration.

## 4. Numerical differences are withheld (needs a decision)

`src/utils/compatibility.ts` allows a difference only when both surveys
state the same vertical datum, the same geoid model and their units, and a
person has set `canCompareNumerically` in the registry.

Today no pair passes:

- 2025 uses GEOID18. 2017-18 uses GEOID12B.
- 2007, Suisun 2018 and Bouldin 2017 state no geoid model.
- Bouldin 2017 states no vertical datum or units.

The app shows each survey's own value and the reason it will not subtract.
It applies no approximate correction.

Options for the sponsor to choose from:

a. Keep differences off (current).
b. Show an "unadjusted difference" with a plain warning that the geoid
   models differ. Simple. Carries an unquantified bias of a few
   centimeters on top of survey accuracy.
c. Apply a published GEOID12B to GEOID18 offset for the region. Needs a
   geodesist to supply or approve the offset and its uncertainty. A single
   regional offset can live in the registry with no backend.
d. Ask DWR whether it can state the geoid for the older surveys.

## 5. Elevation sampling: native coordinates first, Web Mercator second

The browser projects the clicked point into each survey's own coordinate
system (ArcGIS projection engine, loaded from Esri's CDN) and sends plain
"x,y" to the service's identify operation. The server reprojects nothing.
Server-side tests confirmed this path on the 2025, Suisun and Bouldin
services.

If that request fails, the app retries with a Web Mercator point (WKID
102100), which server-side tests confirmed on the 2017-18 Delta, 2007 Delta
and Bouldin services.

The services reject longitude/latitude (WKID 4326) points with
"Transformation is unavailable". The app never sends those.

Why two paths: on 2026-11-29 the sponsor's first live test showed imagery
but no sampled values. Version 0.2.0 sent Web Mercator only, a path never
confirmed on the two 2025 services. Nobody has yet captured the actual
error from that test, so the cause is a best inference, not a finding.

Either path can place the point about a meter off on the ground. Vertical
values are untouched.

## 6. One click samples every survey

A click queries each enabled survey whose coverage outline contains the
point: at most six small requests. A new click cancels the old requests.

## 7. Coverage from queryBoundary

The app draws each service's footprint from its queryBoundary operation,
not its rectangular extent. The footprint is the mosaic outline. Gaps
inside it can still return NoData (seen in the 2007 survey).

## 8. The two 2025 services stay separate layers

Each keeps its own coordinate system and metadata. The map draws both. A
click queries both and uses the first valid value. The app does not merge
the rasters.

## 9. Background maps without keys

Background maps are public tile services from USGS and Esri. None needs a
key. Esri's newer styled basemaps need an API key, so the app does not use
them.

## 10. Place search

Coordinates typed by the user need no service. Place names go to
OpenStreetMap Nominatim, only when the user presses Go, limited to the
Bay and Delta box. Nominatim allows light use only. A busy public site
should switch to a keyed geocoder.

## 11. Share links in the URL fragment

Map center, zoom, surveys, mode, style, opacity and the selected point
live after the `#` in the address. No database.

## 12. Export through a composed image

Save image and Print capture the map and add a caption with survey names,
collection dates, vertical references, sources and a timestamp. The swipe
divider line itself does not appear in the capture.

## 13. NOAA bay-floor layer

Source: NOAA NCEI DEM mosaic image service. In San Francisco Bay it
returns the NCEI 1/9 arc-second coastal model (NAVD 88, completed
2022-10-03). Values are meters. The app shows feet with meters beside.

The layer draws above the LiDAR and asks the server to mask out every cell
above 0 m NAVD88 (standard "Mask" raster function). Water gets bay-floor
colors on a separate blue scale. Land keeps its LiDAR colors. Zero NAVD88
sits near the low-tide line in the Bay, so tidal flats above it stay with
the LiDAR.

One click reads every layer on the map, including the bay floor. The app
does not make the user pick which layer a click reads.

This is a support layer, not a survey. It never takes part in
survey-to-survey comparison. It lives in `src/config/supportLayers.ts`.

NOAA S-102 and BlueTopo were considered. S-102 is download-only (HDF5
files). BlueTopo's public web service serves map tiles; its use here was
not verified.

## 14. Interface cleanup (version 0.4.0)

Explanations moved out of the main flow into closed sections: About these
surveys, What the terms mean, Limits of this tool. The results table shows
the surveys on the map; other surveys sit one click away. The reason the
app withholds a difference sits behind "Why is there no difference shown?".

## 15. Live NOAA stations (version 0.5.0)

Source: NOAA CO-OPS Metadata API (station lists) and Data API (latest
observations). Public, no key. The San Francisco Bay PORTS sensors report
through it.

- The app asks for five station lists (water level, currents, air gap,
  weather, visibility) and keeps stations inside the Bay and Delta box.
- A click on a marker asks for each product that fits the station. A
  product the station does not report drops out without an error.
- Water level is requested twice: NAVD88 (the LiDAR's reference) and MLLW
  (chart datum). NOAA does not offer NAVD88 at every station.
- Times are requested in GMT and shown in the viewer's time zone. A
  reading older than 30 minutes carries an "old reading" flag.
- Readings refresh every 6 minutes while a station is selected.
- Station readings are live. Terrain is not. The station panel uses a
  different background so the two do not blur together.

Not built yet, pending a decision on how to portray it: live water level
compared with shoreline elevation, tide predictions, current arrows.

BlueTopo picture tiles: not verified, not added.

## 16. Remembered setup (version 0.6.0)

The app saves the last view in the browser's localStorage, in the same
form as a share link, minus the clicked point. It also saves which panel
sections are open. Order of precedence on load: share link, saved setup,
defaults. Nothing leaves the user's device. If storage is blocked, the
app opens with defaults.

## 17. Accuracy self-test (version 0.7.0)

The test runs in the user's browser because the build environment cannot
reach the government servers. See `src/services/selfTest.ts` for the
three routes and the pass, note and fail rules.

Tolerances: same pixel read two ways must agree within 0.011. The two
projections may differ by 0.5 (feet, or meters for the NOAA model) in
elevation and about 3 meters in position before a point earns a note.

Limits: it confirms the click path, the projection and the printed number.
It does not confirm the surveys. Random points fall on water and flat
ground more often than on levee slopes, so it under-samples the places
where position error matters most.
