import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AboutDialog } from './components/AboutDialog';
import { ControlPanel } from './components/ControlPanel';
import { SelfTestDialog } from './components/SelfTestDialog';
import { InfoPanel } from './components/InfoPanel';
import { DATASETS, getDataset, selectableDatasets } from './config/datasets';
import { APP_SUBTITLE, APP_TITLE, APP_VERSION, ELEVATION_RANGES } from './config/settings';
import { BAY_FLOOR } from './config/supportLayers';
import { MapController } from './map/MapController';
import { STATION_REFRESH_MS } from './config/liveStations';
import { fetchStationReadings, fetchStations, type LiveStation, type StationReading } from './services/coops';
import { fetchCoverage, fetchServiceHealth, sampleElevation, sampleNoaaModel } from './services/imageService';
import type {
  ComparisonMode,
  CoverageRings,
  DatasetSample,
  DisplayStyle,
  ElevationDataset,
  LonLat,
  NoaaSample,
  SampleOutcome,
  ServiceHealth,
} from './types';
import { assessNumericComparison } from './utils/compatibility';
import { boundsOverlap, pointInCoverage } from './utils/coordinates';
import { composeExport, copyText, downloadCanvas, type ExportCaption } from './utils/exportImage';
import { formatBayFloor, noaaLabel, noaaSourceLine, formatElevation, formatLonLat, formatLonLatPlain, nowStamp, verticalLabel } from './utils/format';
import { clearSaved, loadSavedView, saveView } from './utils/savedState';
import { readUrlState, writeUrlState } from './utils/urlState';

type CoverageState = CoverageRings | 'none';

export function App() {
  // A share link wins. Otherwise reopen the way the user left it. Otherwise defaults.
  const initial = useMemo(() => {
    const fromLink = window.location.hash.replace(/^#/, '');
    return readUrlState(fromLink ? window.location.hash : (loadSavedView() ?? ''));
  }, []);
  const wide = useMemo(() => window.matchMedia('(min-width: 1000px)').matches, []);

  const [modernId, setModernId] = useState(initial.modernId);
  const [historicalId, setHistoricalId] = useState(initial.historicalId);
  const [mode, setMode] = useState<ComparisonMode>(initial.mode);
  const [switchShow, setSwitchShow] = useState<'historical' | 'modern'>('modern');
  const [style, setStyle] = useState<DisplayStyle>(initial.style);
  const [rangeId, setRangeId] = useState(initial.rangeId);
  const [basemapId, setBasemapId] = useState(initial.basemapId);
  const [opacity, setOpacity] = useState(initial.opacity);
  const [showCoverage, setShowCoverage] = useState(initial.showCoverage);
  const [showBayFloor, setShowBayFloor] = useState(initial.showBayFloor);
  const [bayFloorSample, setBayFloorSample] = useState<NoaaSample | 'pending' | null>(null);
  const [showStations, setShowStations] = useState(initial.showStations);
  const [stations, setStations] = useState<LiveStation[] | null>(null);
  const [stationsMessage, setStationsMessage] = useState('');
  const [stationId, setStationId] = useState<string | null>(null);
  const [stationReadings, setStationReadings] = useState<StationReading[] | 'loading' | null>(null);
  const [stationTick, setStationTick] = useState(0);
  const readingsForRef = useRef<string | null>(null);
  const showBayFloorRef = useRef(showBayFloor);
  showBayFloorRef.current = showBayFloor;

  const [center, setCenter] = useState<LonLat>(initial.center);
  const [zoom, setZoom] = useState(initial.zoom);
  const [pointer, setPointer] = useState<LonLat | null>(null);
  const [updating, setUpdating] = useState(true);

  const [selected, setSelected] = useState<LonLat | null>(initial.selected);
  const [samples, setSamples] = useState<DatasetSample[] | null>(null);
  const [sampling, setSampling] = useState(false);
  const [sampleStarted, setSampleStarted] = useState(0);

  const [health, setHealth] = useState<Record<string, ServiceHealth>>({});
  const [coverage, setCoverage] = useState<Record<string, CoverageState>>({});
  const [layerErrors, setLayerErrors] = useState<Record<string, string>>({});

  const [leftOpen, setLeftOpen] = useState(wide);
  // The Details panel stays out of the way until a click gives it something to show.
  const [rightOpen, setRightOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [selfTestOpen, setSelfTestOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [printImage, setPrintImage] = useState<string | null>(null);

  const modern = getDataset(modernId) ?? DATASETS[0];
  const historical = getDataset(historicalId) ?? DATASETS[1];

  const controllerRef = useRef<MapController | null>(null);
  const shareMenuRef = useRef<HTMLDetailsElement>(null);
  const closeMenuThen = (action: () => void) => {
    if (shareMenuRef.current) shareMenuRef.current.open = false;
    action();
  };
  const mainMapRef = useRef<HTMLDivElement>(null);
  const sideMapRef = useRef<HTMLDivElement>(null);
  const sampleAbortRef = useRef<AbortController | null>(null);
  const coverageRef = useRef(coverage);
  coverageRef.current = coverage;

  const say = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? '' : current)), 4000);
  }, []);

  /* ---------- Elevation sampling ---------- */

  const runSampling = useCallback(async (point: LonLat) => {
    sampleAbortRef.current?.abort();
    const controller = new AbortController();
    sampleAbortRef.current = controller;
    const datasets = selectableDatasets().filter((dataset) => dataset.canQueryElevation);

    // Show every survey as "reading" right away, then fill rows as answers arrive.
    setSampling(true);
    setSampleStarted(Date.now());
    setSamples(datasets.map((dataset) => ({ datasetId: dataset.id, bySource: [], value: null, valueSourceId: null, summary: 'pending' })));

    const sampleOne = async (dataset: ElevationDataset): Promise<DatasetSample> => {
      const bySource = await Promise.all(
        dataset.sources.map(async (source) => {
          const known = coverageRef.current[source.id];
          // Skip the request when the point is clearly outside the survey footprint.
          if (known && known !== 'none' && !pointInCoverage(point, known)) {
            return { sourceId: source.id, outcome: { kind: 'outside' } as SampleOutcome };
          }
          const outcome = await sampleElevation(source, point, controller.signal);
          return { sourceId: source.id, outcome };
        }),
      );
      const hit = bySource.find((item) => item.outcome.kind === 'value');
      if (hit && hit.outcome.kind === 'value') {
        return { datasetId: dataset.id, bySource, value: hit.outcome.value, valueSourceId: hit.sourceId, summary: 'value' };
      }
      const error = bySource.find((item) => item.outcome.kind === 'error');
      if (error && error.outcome.kind === 'error') {
        return { datasetId: dataset.id, bySource, value: null, valueSourceId: null, summary: 'error', message: error.outcome.message };
      }
      const allOutside = bySource.every((item) => item.outcome.kind === 'outside');
      return { datasetId: dataset.id, bySource, value: null, valueSourceId: null, summary: allOutside ? 'outside' : 'nodata' };
    };

    const bayFloorJob = async () => {
      if (!showBayFloorRef.current) {
        setBayFloorSample(null);
        return;
      }
      setBayFloorSample('pending');
      try {
        const reading = await sampleNoaaModel(BAY_FLOOR.source.url, point, controller.signal);
        if (!controller.signal.aborted) setBayFloorSample(reading);
      } catch {
        /* cancelled */
      }
    };

    await Promise.all([
      bayFloorJob(),
      ...datasets.map(async (dataset) => {
        let result: DatasetSample;
        try {
          result = await sampleOne(dataset);
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          result = {
            datasetId: dataset.id,
            bySource: [],
            value: null,
            valueSourceId: null,
            summary: 'error',
            message: err instanceof Error ? err.message : 'Unknown error',
          };
        }
        if (controller.signal.aborted) return;
        setSamples((current) => (current ? current.map((item) => (item.datasetId === result.datasetId ? result : item)) : current));
      }),
    ]);
    if (!controller.signal.aborted) setSampling(false);
  }, []);

  const selectPoint = useCallback(
    (point: LonLat) => {
      setSelected(point);
      controllerRef.current?.setMarker(point);
      setRightOpen(true);
      void runSampling(point);
    },
    [runSampling],
  );
  const selectPointRef = useRef(selectPoint);
  selectPointRef.current = selectPoint;

  // Turning the bay-floor layer on or off changes what a click reads.
  useEffect(() => {
    if (selected) void runSampling(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showBayFloor]);

  /* ---------- Map setup ---------- */

  useEffect(() => {
    const controller = new MapController({
      onClick: (point) => selectPointRef.current(point),
      onViewChange: (nextCenter, nextZoom) => {
        setCenter(nextCenter);
        setZoom(nextZoom);
      },
      onPointerMove: setPointer,
      onUpdating: setUpdating,
      onLayerError: (sourceId, message) => setLayerErrors((current) => ({ ...current, [sourceId]: message })),
      onStationClick: (id) => {
        setStationId(id);
        setRightOpen(true);
      },
      onLayerReady: (sourceId) =>
        setLayerErrors((current) => {
          if (!(sourceId in current)) return current;
          const next = { ...current };
          delete next[sourceId];
          return next;
        }),
    });
    controllerRef.current = controller;
    if (mainMapRef.current) controller.attach(0, mainMapRef.current, { center: initial.center, zoom: initial.zoom });
    if (initial.selected) selectPointRef.current(initial.selected);
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [initial]);

  // Connectivity check and coverage outline for every configured service.
  const checkService = useCallback(async (sourceId: string, url: string, signal?: AbortSignal) => {
    setHealth((current) => ({ ...current, [sourceId]: { state: 'checking' } }));
    try {
      const result = await fetchServiceHealth(url, signal);
      setHealth((current) => ({ ...current, [sourceId]: result }));
      if (result.state !== 'ok') return;
      const rings = await fetchCoverage(url, signal);
      setCoverage((current) => ({ ...current, [sourceId]: rings ?? 'none' }));
      if (rings) controllerRef.current?.setCoverage(sourceId, rings);
    } catch {
      /* cancelled */
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    for (const dataset of selectableDatasets()) {
      for (const source of dataset.sources) void checkService(source.id, source.url, controller.signal);
    }
    return () => controller.abort();
  }, [checkService]);

  useEffect(() => {
    controllerRef.current?.apply({ mode, modern, historical, switchShow, style, rangeId, opacity, basemapId, showCoverage, showBayFloor });
  }, [mode, modern, historical, switchShow, style, rangeId, opacity, basemapId, showCoverage, showBayFloor]);

  useEffect(() => {
    if (mode !== 'side' || !sideMapRef.current) return;
    const controller = controllerRef.current;
    controller?.attach(1, sideMapRef.current, { center, zoom });
    return () => controller?.detach(1);
    // The second map copies the first map's position when it is created.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  /* ---------- Live NOAA stations ---------- */

  // Load the station list the first time the user turns the layer on.
  useEffect(() => {
    if (!showStations || stations) return;
    const controller = new AbortController();
    setStationsMessage('Loading NOAA stations');
    fetchStations(controller.signal)
      .then(({ stations: list, failedKinds }) => {
        setStations(list);
        setStationsMessage(
          list.length === 0
            ? 'NOAA returned no stations. The station service may be down.'
            : failedKinds.length
              ? `${list.length} stations. Some station lists did not load.`
              : `${list.length} stations`,
        );
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [showStations, stations]);

  useEffect(() => {
    controllerRef.current?.setStations(showStations && stations ? stations : [], stationId);
  }, [showStations, stations, stationId, mode]);

  const station = showStations && stations ? (stations.find((item) => item.id === stationId) ?? null) : null;

  // Read the selected station now, then again on NOAA's reporting cycle.
  useEffect(() => {
    if (!station) {
      setStationReadings(null);
      return;
    }
    const controller = new AbortController();
    // Keep the old numbers on screen during a refresh of the same station only.
    if (readingsForRef.current !== station.id) setStationReadings('loading');
    readingsForRef.current = station.id;
    fetchStationReadings(station, controller.signal)
      .then((readings) => setStationReadings(readings))
      .catch(() => undefined);
    const timer = window.setTimeout(() => setStationTick((tick) => tick + 1), STATION_REFRESH_MS);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station?.id, stationTick]);

  /* ---------- Shareable URL ---------- */

  const shareHash = useMemo(
    () => writeUrlState({ center, zoom, modernId, historicalId, mode, style, rangeId, basemapId, opacity, showCoverage, showBayFloor, showStations, selected }),
    [center, zoom, modernId, historicalId, mode, style, rangeId, basemapId, opacity, showCoverage, showBayFloor, showStations, selected],
  );
  useEffect(() => {
    window.history.replaceState(null, '', shareHash);
    saveView(shareHash);
  }, [shareHash]);

  /* ---------- Coverage messages ---------- */

  const coverageAt = useCallback(
    (dataset: ElevationDataset, point: LonLat): 'inside' | 'outside' | 'unknown' => {
      let unknown = false;
      for (const source of dataset.sources) {
        const data = coverage[source.id];
        if (!data || data === 'none') unknown = true;
        else if (pointInCoverage(point, data)) return 'inside';
      }
      return unknown ? 'unknown' : 'outside';
    },
    [coverage],
  );

  const comparing = mode !== 'single' && modern.id !== historical.id;
  const coverageNotice = useMemo(() => {
    const modernHere = coverageAt(modern, center);
    if (!comparing) {
      return modernHere === 'outside' ? `${modern.shortName} has no coverage at the center of this map. Pan toward the coverage outline.` : '';
    }
    const known = (dataset: ElevationDataset) =>
      dataset.sources.map((source) => coverage[source.id]).filter((item): item is CoverageRings => Boolean(item) && item !== 'none');
    const a = known(modern);
    const b = known(historical);
    if (a.length === modern.sources.length && b.length === historical.sources.length && !a.some((x) => b.some((y) => boundsOverlap(x, y)))) {
      return `${historical.shortName} and ${modern.shortName} do not overlap anywhere. Choose another pair to compare.`;
    }
    const historicalHere = coverageAt(historical, center);
    const missing = [modernHere === 'outside' ? modern.shortName : '', historicalHere === 'outside' ? historical.shortName : ''].filter(Boolean);
    if (missing.length) {
      return `${missing.join(' and ')} ${missing.length > 1 ? 'do' : 'does'} not cover the center of this map. Comparison works only where both surveys have data.`;
    }
    return '';
  }, [comparing, coverage, coverageAt, modern, historical, center]);

  /* ---------- Service status ---------- */

  const activeDatasets = comparing ? [modern, historical] : [modern];
  const activeSources = [...activeDatasets.flatMap((dataset) => dataset.sources), ...(showBayFloor ? [BAY_FLOOR.source] : [])];
  const failing = activeSources.filter((source) => layerErrors[source.id] || health[source.id]?.state === 'error');
  const checking = activeDatasets.flatMap((dataset) => dataset.sources).some((source) => !health[source.id] || health[source.id].state === 'checking');
  const availability = failing.length
    ? `Service problem: ${failing.map((source) => source.label).join(', ')}`
    : checking
      ? 'Checking services'
      : 'Services reachable';

  const retry = useCallback(
    (sourceId: string) => {
      setLayerErrors((current) => {
        const next = { ...current };
        delete next[sourceId];
        return next;
      });
      controllerRef.current?.retry(sourceId);
      if (sourceId === BAY_FLOOR.source.id) return;
      const source = DATASETS.flatMap((dataset) => dataset.sources).find((item) => item.id === sourceId);
      if (source) void checkService(source.id, source.url);
    },
    [checkService],
  );

  /* ---------- Copy, save, print ---------- */

  const sourceText = useCallback(() => {
    return activeDatasets
      .map((dataset) =>
        [
          dataset.displayName,
          `  Data collected: ${dataset.surveyLabel}`,
          dataset.publicationDate ? `  Service published: ${dataset.publicationDate} (not a survey date)` : '',
          `  Source: ${dataset.sourceOrganization}`,
          `  Horizontal reference: ${dataset.horizontalReference}`,
          `  Vertical reference: ${verticalLabel(dataset)}`,
          `  Grid spacing: ${dataset.gridResolution}`,
          ...dataset.sources.map((source) => `  Service: ${source.url}`),
          `  Attribution: ${dataset.attribution}`,
        ]
          .filter(Boolean)
          .join('\n'),
      )
      .join('\n\n');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modern, historical, comparing]);

  const resultsText = useCallback(() => {
    if (!selected || !samples) return '';
    const lines = [`Location: ${formatLonLatPlain(selected)} (latitude, longitude)`];
    for (const sample of samples) {
      const dataset = getDataset(sample.datasetId);
      if (!dataset) continue;
      const value =
        sample.summary === 'value'
          ? formatElevation(sample.value as number, dataset.vertical.units)
          : sample.summary === 'outside'
            ? 'outside survey coverage'
            : sample.summary === 'nodata'
              ? 'no data'
              : sample.summary === 'pending'
                ? 'still reading'
                : 'service error';
      lines.push(`${dataset.displayName} (surveyed ${dataset.surveyLabel}; ${verticalLabel(dataset)}): ${value}`);
    }
    if (comparing) {
      const assessment = assessNumericComparison(historical, modern);
      if (!assessment.allowed) lines.push(`Difference not calculated: ${assessment.blockers.join(' ')}`);
    }
    if (bayFloorSample && bayFloorSample !== 'pending') {
      lines.push(`${noaaLabel(bayFloorSample)} (${BAY_FLOOR.displayName}; ${noaaSourceLine(bayFloorSample)}): ${formatBayFloor(bayFloorSample.outcome)}. Not a chart depth.`);
    }
    lines.push('Source: government-hosted ArcGIS image services (California DWR, NOAA). Measured terrain, not a flood forecast.');
    lines.push(`Retrieved: ${nowStamp()}`);
    return lines.join('\n');
  }, [selected, samples, comparing, historical, modern, bayFloorSample]);

  const buildExport = useCallback(async (): Promise<HTMLCanvasElement | null> => {
    const controller = controllerRef.current;
    if (!controller) return null;
    const maps = await controller.capture();
    if (!maps.length) return null;
    const onMap =
      mode === 'single' ? [modern] : mode === 'switch' ? [switchShow === 'historical' ? historical : modern] : [historical, modern];
    const range = ELEVATION_RANGES.find((item) => item.id === rangeId);
    const caption: ExportCaption = {
      title: APP_TITLE,
      mapLabels:
        maps.length > 1
          ? [`Historical: ${historical.displayName}`, `Modern: ${modern.displayName}`]
          : [mode === 'swipe' ? `Swipe: ${historical.shortName} (left) and ${modern.shortName} (right)` : onMap[0].displayName],
      lines: [
        ...onMap.map(
          (dataset) =>
            `${dataset.displayName}. Data collected ${dataset.surveyLabel}. ${verticalLabel(dataset)}. Source: ${dataset.attribution}.`,
        ),
        ...(showBayFloor ? [`Water areas: ${BAY_FLOOR.displayName}. ${BAY_FLOOR.compiledLabel}. ${BAY_FLOOR.verticalDatum}. Not a chart depth. Not for navigation.`] : []),
        style === 'hillshade' ? 'Display: hillshade.' : `Display: ${style === 'gray' ? 'grayscale' : 'color'} elevation, ${range?.label ?? ''}. Same scale for every survey.`,
        `Map center: ${formatLonLat(center)}.${selected ? ` Selected location: ${formatLonLat(selected)}.` : ''}`,
        'Measured terrain from past surveys. Not a flood forecast. Check official warnings and maps for decisions.',
        `Generated ${nowStamp()}.`,
      ],
    };
    return composeExport(maps, caption);
  }, [mode, modern, historical, switchShow, rangeId, style, center, selected, showBayFloor]);

  const saveImage = useCallback(async () => {
    try {
      const canvas = await buildExport();
      if (!canvas) return;
      await downloadCanvas(canvas, `elevation-map-${new Date().toISOString().slice(0, 10)}.png`);
      say('Map image saved.');
    } catch {
      say('The browser could not save the map image.');
    }
  }, [buildExport, say]);

  const printMap = useCallback(async () => {
    try {
      const canvas = await buildExport();
      if (!canvas) return;
      setPrintImage(canvas.toDataURL('image/png'));
    } catch {
      say('The browser could not prepare the map for printing.');
    }
  }, [buildExport, say]);

  const copyLink = useCallback(async () => {
    const ok = await copyText(`${window.location.origin}${window.location.pathname}${shareHash}`);
    say(ok ? 'Link copied. It reopens this exact map view.' : 'Copy failed. Copy the address from the browser bar instead.');
  }, [shareHash, say]);

  /* ---------- Render ---------- */

  // Short readout on the map itself, so a value shows even with the Details panel closed.
  const chipText = (() => {
    if (!samples) return '';
    const onMap = comparing ? [historical, modern] : [modern];
    const bay =
      showBayFloor && bayFloorSample
        ? [bayFloorSample === 'pending' ? `${BAY_FLOOR.shortName}: reading` : `${noaaLabel(bayFloorSample)}: ${formatBayFloor(bayFloorSample.outcome)}`]
        : [];
    return [...onMap
      .map((dataset) => {
        const sample = samples.find((item) => item.datasetId === dataset.id);
        const text = !sample
          ? 'not sampled'
          : sample.summary === 'pending'
            ? 'reading elevation'
            : sample.summary === 'value'
              ? formatElevation(sample.value as number, dataset.vertical.units)
              : sample.summary === 'outside'
                ? 'outside survey coverage'
                : sample.summary === 'nodata'
                  ? 'no data here'
                  : 'service did not answer';
        return `${dataset.shortName}: ${text}`;
      }), ...bay]
      .join('   |   ');
  })();

  const activeName =
    mode === 'single'
      ? modern.shortName
      : mode === 'switch'
        ? switchShow === 'historical'
          ? historical.shortName
          : modern.shortName
        : `${historical.shortName} and ${modern.shortName}`;
  const shownPoint = pointer ?? center;

  return (
    <div className={`app${leftOpen ? ' left-open' : ''}${rightOpen ? ' right-open' : ''}`}>
      <a className="skip-link" href="#map-region">
        Skip to map
      </a>
      <header className="app-header">
        <div className="titles">
          <h1>{APP_TITLE}</h1>
          <p>{APP_SUBTITLE}</p>
        </div>
        <nav className="header-actions" aria-label="Map actions">
          <button type="button" aria-expanded={leftOpen} aria-controls="left-panel" onClick={() => setLeftOpen((open) => !open)}>
            Controls
          </button>
          <button type="button" aria-expanded={rightOpen} aria-controls="right-panel" onClick={() => setRightOpen((open) => !open)}>
            Details
          </button>
          <details className="menu" ref={shareMenuRef}>
            <summary>Share</summary>
            <div className="menu-list">
              <button type="button" onClick={() => closeMenuThen(copyLink)}>
                Copy link to this view
              </button>
              <button type="button" onClick={() => closeMenuThen(saveImage)}>
                Save map image
              </button>
              <button type="button" onClick={() => closeMenuThen(printMap)}>
                Print map
              </button>
            </div>
          </details>
          <button type="button" onClick={() => setAboutOpen(true)}>
            About the data
          </button>
        </nav>
      </header>

      <div className="app-body">
        <aside id="left-panel" className="panel left" aria-label="Map controls" hidden={!leftOpen}>
          <ControlPanel
            modern={modern}
            historical={historical}
            mode={mode}
            switchShow={switchShow}
            style={style}
            rangeId={rangeId}
            basemapId={basemapId}
            opacity={opacity}
            showCoverage={showCoverage}
            showBayFloor={showBayFloor}
            onShowBayFloor={setShowBayFloor}
            showStations={showStations}
            stationsMessage={stationsMessage}
            onShowStations={(value) => {
              setShowStations(value);
              if (!value) setStationId(null);
            }}
            onModern={setModernId}
            onHistorical={setHistoricalId}
            onMode={(next) => {
              setMode(next);
              if (next === 'switch') setSwitchShow('modern');
            }}
            onSwitchShow={() => setSwitchShow((current) => (current === 'modern' ? 'historical' : 'modern'))}
            onStyle={setStyle}
            onRange={setRangeId}
            onBasemap={setBasemapId}
            onOpacity={setOpacity}
            onShowCoverage={setShowCoverage}
            onSelfTest={() => setSelfTestOpen(true)}
            onReset={() => {
              clearSaved();
              window.history.replaceState(null, '', window.location.pathname);
              window.location.reload();
            }}
            onGoTo={(point, nextZoom) => {
              controllerRef.current?.goTo(point, nextZoom);
              if (!wide) setLeftOpen(false);
            }}
          />
        </aside>

        <main id="map-region" className={`map-region${mode === 'side' ? ' side' : ''}`} tabIndex={-1}>
          {coverageNotice && (
            <div className="map-notice" role="status">
              {coverageNotice}
            </div>
          )}
          {failing.length > 0 && (
            <div className="map-notice error" role="alert">
              {failing.map((source) => source.label).join(', ')} did not load. The rest of the app still works.{' '}
              {failing.map((source) => (
                <button key={source.id} type="button" onClick={() => retry(source.id)}>
                  Retry {source.label}
                </button>
              ))}
            </div>
          )}
          {selected && samples && (
            <div className="map-chip" role="status" aria-live="polite">
              {sampling && <span className="spinner" aria-hidden="true" />}
              {chipText}
            </div>
          )}
          <div className="map-wrap">
            <div className="map-cell">
              <div className={`map-label${selected && samples && mode !== 'side' ? ' covered' : ''}`}>
                {mode === 'side' ? `Historical: ${historical.shortName} (${historical.surveyLabel})` : mode === 'swipe' ? `Left: ${historical.shortName}. Right: ${modern.shortName}` : `${activeName}`}
              </div>
              <div ref={mainMapRef} className="map" role="application" aria-label={`Map showing ${activeName}`} />
            </div>
            {mode === 'side' && (
              <div className="map-cell">
                <div className="map-label">
                  Modern: {modern.shortName} ({modern.surveyLabel})
                </div>
                <div ref={sideMapRef} className="map" role="application" aria-label={`Map showing ${modern.shortName}`} />
              </div>
            )}
          </div>
          {mode === 'switch' && (
            <button type="button" className="primary switch-floating" onClick={() => setSwitchShow((current) => (current === 'modern' ? 'historical' : 'modern'))}>
              Switch to {switchShow === 'historical' ? modern.shortName : historical.shortName}
            </button>
          )}
        </main>

        <aside id="right-panel" className="panel right" aria-label="Location details" hidden={!rightOpen}>
          <InfoPanel
            selected={selected}
            samples={samples}
            sampling={sampling}
            showBayFloor={showBayFloor}
            bayFloorSample={bayFloorSample}
            station={station}
            stationReadings={stationReadings}
            onStationRefresh={() => setStationTick((tick) => tick + 1)}
            onStationClose={() => setStationId(null)}
            sampleStarted={sampleStarted}
            onResample={() => {
              if (selected) void runSampling(selected);
            }}
            mode={mode}
            modern={modern}
            historical={historical}
            health={health}
            layerErrors={layerErrors}
            onRetry={retry}
            onCopyCoordinates={async () => {
              if (selected) say((await copyText(formatLonLatPlain(selected))) ? 'Coordinates copied.' : 'Copy failed.');
            }}
            onCopyResults={async () => say((await copyText(resultsText())) ? 'Elevation results copied.' : 'Copy failed.')}
            onCopySources={async () => say((await copyText(sourceText())) ? 'Source information copied.' : 'Copy failed.')}
            onClear={() => {
              sampleAbortRef.current?.abort();
              setSelected(null);
              setSamples(null);
              setSampling(false);
              controllerRef.current?.setMarker(null);
            }}
          />
        </aside>
      </div>

      <footer className="status-bar">
        <span role="status" aria-live="polite">
          {updating ? 'Loading map data' : 'Ready'}
          {availability === 'Services reachable' ? '' : `. ${availability}`}
        </span>
        <span>
          {pointer ? 'Pointer' : 'Center'}: {formatLonLat(shownPoint, 4)}
        </span>
        <span className="status-limit">Measured terrain. Not a flood forecast.</span>
        <span className="version">v{APP_VERSION}</span>
      </footer>

      <div className="toast" role="status" aria-live="polite">
        {toast}
      </div>

      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <SelfTestDialog open={selfTestOpen} coverage={coverage} onClose={() => setSelfTestOpen(false)} />

      {printImage && (
        <div className="print-sheet">
          <img
            src={printImage}
            alt="Map prepared for printing, with survey names, dates and sources"
            onLoad={() => {
              window.print();
              setPrintImage(null);
            }}
          />
        </div>
      )}
    </div>
  );
}
