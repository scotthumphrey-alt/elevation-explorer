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

## 5. Elevation sampling sends Web Mercator points

The DWR services reject identify requests in longitude/latitude with
"Transformation is unavailable". They accept Web Mercator (WKID 102100).
The map also requests imagery in Web Mercator, so the sampled pixel matches
the pixel on screen. The server projects the point to the survey's native
system. Which datum shift it applies, if any, is not confirmed. Assume the
point can land about a meter off on the ground. Vertical values are untouched.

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
