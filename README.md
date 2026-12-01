# San Francisco Bay and Delta Elevation Explorer

Historical LiDAR comparison and emergency management decision support.
Project sponsor context: Marine Exchange of the San Francisco Bay Region (SFMX).

The app runs entirely in a web browser. It reads elevation data straight from
California DWR map services. SFMX hosts no elevation data and runs no server.

## Start here (desktop)

You need Node.js (current LTS) on the desktop. Node only builds and previews
the app. The finished website does not need it.

```
npm install
npm run dev
```

Open the address the terminal prints (normally http://localhost:5173).

Then run the first-run checks in `DEVELOPMENT_STATUS.md`. Those checks cover
what nobody has confirmed in a real browser yet.

## Build the production files

```
npm run build
```

The `dist` folder is the whole website. To look at it locally:

```
npm run preview
```

Do not double-click `dist/index.html`. Browsers block module scripts opened
from the file system. Use `npm run preview` or any static web host.

## Deploy

Upload the contents of `dist` to any static host: GitHub Pages, Cloudflare
Pages, Netlify, or a plain web server. All paths are relative, so the site
works from a sub-folder. Use HTTPS.

## Use the app

1. Find a location: type a place name or coordinates, or pick a quick link.
2. Pick a modern survey and a historical survey.
3. Pick a comparison mode: one survey, switch layers, side by side, or swipe.
4. Click the map. The Details panel lists the elevation from every survey
   that covers the point.
5. Share link copies an address that reopens the same view. Save image and
   Print add survey names, dates and sources to the output.

## Add or change a dataset

Edit `src/config/datasets.ts`. One entry per survey. Service URLs live only
in that file. Record what you tested in the entry's `verification` block.
Leave `canCompareNumerically` false until the vertical references are
confirmed compatible. See `TECHNICAL_DECISIONS.md`.

Other settings (quick links, background maps, color ranges) live in
`src/config/settings.ts`.

## Maintain

- Run `npm outdated` a few times a year. Update `@arcgis/core` on purpose,
  then rebuild and rerun the first-run checks.
- If DWR renames or retires a service, the app shows a service problem.
  Update the URL in the registry.

## What the website loads from other hosts

| Host | Purpose | Key needed |
| --- | --- | --- |
| gis.water.ca.gov | Elevation services (California DWR) | No |
| js.arcgis.com | ArcGIS SDK support files (fonts, text, workers) | No |
| services.arcgisonline.com | Esri background maps | No |
| basemap.nationalmap.gov | USGS background maps | No |
| gis.ngdc.noaa.gov | NOAA coastal elevation model | No |
| api.tidesandcurrents.noaa.gov | Live NOAA station readings | No |
| nominatim.openstreetmap.org | Place-name search, only when the user presses Go | No |

No API key, no account, no tracking, no stored user data.

## Folder guide

```
src/config/      dataset registry and settings
src/components/  interface panels
src/map/         map views, layers, comparison modes, renderers
src/services/    calls to government services and place search
src/utils/       coordinates, datum safety, formatting, share links, export
src/types/       TypeScript data structures
src/styles/      styling
```

Project records: `DATA_SOURCES.md`, `DEVELOPMENT_STATUS.md`,
`TECHNICAL_DECISIONS.md`, `KNOWN_LIMITATIONS.md`.
