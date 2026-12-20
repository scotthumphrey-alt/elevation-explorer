# Development Status

Last update: December 20, 2026. Version 0.8.0.

## Live test log

- 2026-11-29, sponsor, GitHub Pages site: the map and elevation imagery
  display, and coverage outlines show. Clicking the map showed "Reading
  values" and never a number.
- 2026-11-29, version 0.3.0 response: sampling now tries native
  coordinates first and Web Mercator second; each survey's row fills in as
  its answer arrives; a spinner, a count and a seconds timer show progress;
  the selected surveys' values also show in a bar above the map; failed
  rows state the reason and offer Try again. Tested offline only. Needs a
  live retest.
- 2026-11-30, version 0.4.0: added the NOAA bay-floor layer (off by
  default, under Layers and display) and cleaned up both side panels:
  collapsible sections, a four-button compare control, a Share menu, a
  shorter results table and status bar. Tested offline only. The bay-floor
  layer's display in a live browser is unconfirmed.

"Built" means the code exists, compiles, and passed the offline test.
"Confirmed live" means someone watched it work in a desktop browser against
the real government services. Imagery display, elevation sampling and the NOAA layer are confirmed live.

- 2026-11-30, sponsor, live site: click sampling returns values (11.62 ft
  on the San Francisco waterfront, 2025 survey). The NOAA layer draws in
  the water and its click value returns. Both are now confirmed live.
- 2026-11-30, version 0.4.1: a NOAA reading now carries a label for what
  it is at the clicked spot (bay floor or land) and the facts of the source
  tile that answered. Version number added to the bottom bar.

- 2026-11-30, version 0.5.0: first cut of live NOAA stations (Phase 4
  start). Off by default under Layers and display. Markers for water
  level, current, air gap and weather stations in the Bay and Delta box.
  A click on a marker lists the latest readings. Tested offline with
  canned responses only. The live NOAA calls have NOT run from a browser
  or from the build environment. Field names follow NOAA's published API
  and need a live check.

- 2026-12-05, version 0.6.0: the app remembers the last setup in the
  browser (surveys, compare mode, layers, display, map position, and which
  panel sections are rolled up). A share link still overrides it. Reset
  button added. Details panel starts closed. Less text on screen. Tested
  offline. No 3D mode exists in this app; the sponsor's 3D navigation
  request awaits a decision on whether to add one.

- 2026-12-05, version 0.7.0: built-in accuracy test (Layers and display,
  Run accuracy test). Random points per survey, each read three ways:
  the app's click path, a server-projected identify, and getSamples.
  Offline run with planted errors: it caught a same-pixel mismatch as
  Fail and a projection difference as Note. Not yet run live.

- 2026-12-20, version 0.8.0: added Marin County 2018-2019 LiDAR from
  MarinMap, as two selectable surveys: bare earth (DEM) and surface (DSM,
  tree and building tops). New quick links for Mount Tamalpais and
  Richardson Bay, and a "Hills and mountains (0 to 2,600 ft)" color range.
  Coverage outlines now accept a rectangle when a service returns no
  footprint polygon. Server-side checks passed. Display and click values
  in a browser, and CORS from the GitHub Pages site, are not yet confirmed.

## First-run checks (do these on the desktop)

1. The map opens and shows 2025 elevation colors around the Bay and Delta.
2. Blue coverage outlines appear for both 2025 services.
3. Click land inside the outline. The Details panel shows a 2025 value.
4. Quick link: Sacramento-San Joaquin Delta. Choose Swipe. Drag the divider.
5. Choose Side by side. Pan one map. The other follows.
6. Choose Switch layers. Press the Switch button.
7. Click Bouldin Island (about 38.10, -121.53). Expect about -17.9 ft from
   both 2017 surveys.
8. Try Hillshade and each background map.
9. Press Share link, paste it in a new tab. The same view opens.
10. Press Save image and Print. Check that survey names and dates appear.
11. Open the browser console (F12). Note any red errors that mention CORS.

If step 1 fails with a CORS error, the DWR server blocks browser requests
from other sites. Stop and report it. The fix is a request to DWR, not a
proxy.

## Phase 1: Working browser viewer

| Feature | Built | Confirmed live |
| --- | --- | --- |
| React, TypeScript, Vite, ArcGIS Maps SDK 5.2 | Yes | n/a |
| Dataset registry | Yes | n/a |
| 2025 services shown as one dataset | Yes | No |
| Fixed-range elevation legend | Yes | No |
| Location search, coordinates, quick links | Yes | No |
| Click to inspect elevation | Yes | No |
| Source metadata display, live service check | Yes | No |
| Loading and error handling, retry | Yes | Offline test only |

## Phase 2: Historical comparison

| Feature | Built | Confirmed live |
| --- | --- | --- |
| 2017-18 Delta, 2007 Delta, 2018 Suisun, 2017 Bouldin in registry | Yes | No |
| Dataset selection (either side) | Yes | No |
| Coverage outlines from queryBoundary | Yes | No |
| Coverage messages (no overlap, outside coverage) | Yes | Offline test only |
| Layer switching | Yes | No |
| Side by side, linked maps | Yes | Offline test only |
| Swipe (ArcGIS Swipe widget) | Yes | No |
| Share link, save image, print, copy | Yes | Offline test only |

## Phase 3: Elevation change analysis

| Feature | Status |
| --- | --- |
| Datum compatibility check | Built. Blocks every current pair. |
| Point elevation difference | Built, but never shown: no pair passes the check. |
| Uncertainty reporting | Cautions only. No numeric uncertainty yet. |
| Area change maps | Not started. Blocked on datum reconciliation. |

Blocked on a decision: how to reconcile GEOID12B (2017-18) with GEOID18
(2025), and what to do with surveys that state no geoid. See
`TECHNICAL_DECISIONS.md`, decision 4.

## Phase 4: Emergency management tools

Started. Live station readings built (unconfirmed live). Not started: water level against terrain, scenario screening, infrastructure layers.

## Tests performed

- TypeScript type check: passed.
- Production build: passed. Output about 19 MB of static files.
- Server-side service checks: see `DATA_SOURCES.md` validation log.
- Offline browser test (headless Chrome, 1440 px and 390 px wide). The test
  environment cannot reach the government servers, so the test fed the app
  canned responses shaped like the real ones. It confirmed: the app starts
  with no script errors; all four modes switch; two linked maps appear in
  side by side; the swipe control appears; clicking the map fills the
  results table, including "outside coverage", "service error" and a value
  with unstated units; the difference stays withheld with the reason shown;
  a failed service raises a visible message while the app keeps working;
  print capture runs; the phone layout has no sideways scroll.
- Not tested: real imagery, real colors, hillshade appearance, swipe
  alignment against real data, CORS, performance, screen readers.

## Next recommended steps

1. Run the first-run checks above and report results.
2. Decide the geoid question (Phase 3 gate).
3. Evaluate `SanJoaquinValley_Zone3_2021_LIDAR` for the south Delta.
4. Start the NOAA water-level module design.
