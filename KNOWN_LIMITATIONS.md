# Known Limitations

## Not yet confirmed

- Elevation sampling has not returned a value in a live browser test.
  Version 0.3.0 changes how the app asks. It needs a retest.
- Swipe, side by side and hillshade have not been checked against live
  imagery by anyone but the sponsor's first look.

- The NOAA bay-floor layer has not been seen in a live browser. If NOAA's
  server rejects the mask request, the layer shows a service problem.

## Scientific limits

- The bay-floor layer is a compiled model with soundings of many dates.
  It is far coarser than the LiDAR and is not a chart depth.

- No numerical elevation differences. Vertical references differ or are
  not stated. See `TECHNICAL_DECISIONS.md`, decision 4.
- The 2025 survey is hydroflattened. Values over water are flattened
  surfaces, not depths.
- Horizontal references differ between surveys. The same map point can
  fall about a meter apart on the ground. On levee slopes that matters.
- The app reports no numeric uncertainty for any value.
- Bouldin 2017 states no vertical datum or units. Its values show as
  "units not stated".
- The 2007 survey returns NoData in places inside its outline.
- A color scale clips: ground below or above the chosen range shows the
  end color.

## Functional limits

- No area change maps, statistics or thresholds.
- No water levels, no inundation screening.
- No infrastructure layers.
- No 2010-2011 NOAA survey: no hosted image service found.
- No CSV or PDF report.
- Hillshade is browser-computed and exaggerated 3x. It is a visual aid.
- The swipe divider does not appear in saved images.
- Place search depends on OpenStreetMap Nominatim and allows light use
  only.
- Quick-link coordinates are approximate centers.

## Operational limits

- The app depends on servers SFMX does not control: DWR, Esri's CDN and
  basemaps, USGS basemaps. When one fails, the app says so and keeps
  running. It never substitutes another survey.
- DWR documents no rate limits. Heavy public use is untested.
- Maximum single image request on the DWR services: 15,000 by 4,100
  pixels. Normal screens stay far below it.

## Accessibility

- Controls have labels, keyboard access, visible focus and status
  messages. Coverage outlines differ by line pattern as well as color.
- The map canvas itself is not readable by screen readers. Elevation
  values reach those users through the Details panel after a location
  search plus a map click, which still needs a pointer. A keyboard
  "sample at map center" control would close that gap.
- No formal WCAG 2.2 AA audit yet.

## This is not

- A flood forecast, tsunami map, or navigation product.
- A real-time terrain feed. The terrain is as surveyed on the dates shown.
- Evidence of damage from any event after the latest survey.
