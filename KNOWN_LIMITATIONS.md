# Known Limitations

## Not yet confirmed

- Nobody has run the app in a desktop browser against the live services.
  Server-side checks passed. Browser rendering and cross-origin access are
  unconfirmed. See the first-run checks in `DEVELOPMENT_STATUS.md`.
- If the DWR server does not allow cross-origin requests, the browser will
  block the app. The project rules forbid a proxy. DWR would need to enable
  access.

## Scientific limits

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
