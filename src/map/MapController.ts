/**
 * Owns the ArcGIS map views, elevation layers, coverage outlines, and the
 * three comparison modes. React components call this class; they do not
 * touch the ArcGIS SDK directly.
 *
 * Pane 0 is the main map. Pane 1 exists only for side-by-side mode.
 */
import Basemap from '@arcgis/core/Basemap.js';
import Graphic from '@arcgis/core/Graphic.js';
import EsriMap from '@arcgis/core/Map.js';
import * as reactiveUtils from '@arcgis/core/core/reactiveUtils.js';
import Point from '@arcgis/core/geometry/Point.js';
import Polygon from '@arcgis/core/geometry/Polygon.js';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer.js';
import ImageryLayer from '@arcgis/core/layers/ImageryLayer.js';
import TileLayer from '@arcgis/core/layers/TileLayer.js';
import TileInfo from '@arcgis/core/layers/support/TileInfo.js';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol.js';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol.js';
import MapView from '@arcgis/core/views/MapView.js';
import ScaleBar from '@arcgis/core/widgets/ScaleBar.js';
import Swipe from '@arcgis/core/widgets/Swipe.js';
import Color from '@arcgis/core/Color.js';
import RasterFunction from '@arcgis/core/layers/support/RasterFunction.js';
import RasterStretchRenderer from '@arcgis/core/renderers/RasterStretchRenderer.js';
import AlgorithmicColorRamp from '@arcgis/core/rest/support/AlgorithmicColorRamp.js';
import MultipartColorRamp from '@arcgis/core/rest/support/MultipartColorRamp.js';
import { BASEMAPS, DEFAULT_BASEMAP_ID } from '../config/settings';
import { STATION_KINDS } from '../config/liveStations';
import { BAY_FLOOR } from '../config/supportLayers';
import type { LiveStation } from '../services/coops';
import type { ComparisonMode, CoverageRings, DisplayStyle, ElevationDataset, LonLat, ServiceSource } from '../types';
import { buildRenderer, rendererKey } from './renderers';

export interface MapConfig {
  mode: ComparisonMode;
  modern: ElevationDataset;
  historical: ElevationDataset;
  /** In layer-switching mode: which survey is showing right now. */
  switchShow: 'historical' | 'modern';
  style: DisplayStyle;
  rangeId: string;
  opacity: number;
  basemapId: string;
  showCoverage: boolean;
  /** Draw the NOAA bay-floor layer over the water. */
  showBayFloor: boolean;
}

export interface MapEvents {
  onClick(point: LonLat): void;
  onViewChange(center: LonLat, zoom: number): void;
  onPointerMove(point: LonLat | null): void;
  onUpdating(updating: boolean): void;
  onLayerError(sourceId: string, message: string): void;
  onLayerReady(sourceId: string): void;
  onStationClick(stationId: string): void;
}

interface Pane {
  map: EsriMap;
  view: MapView;
  coverage: GraphicsLayer;
  marker: GraphicsLayer;
  stations: GraphicsLayer;
  layers: Map<string, ImageryLayer>;
  bayFloor: ImageryLayer | null;
  basemapId: string;
  handles: { remove(): void }[];
  container: HTMLDivElement;
}

const MODERN_OUTLINE = [0, 76, 153, 1];
const HISTORICAL_OUTLINE = [178, 70, 0, 1];

function makeBasemap(id: string): Basemap {
  const def = BASEMAPS.find((item) => item.id === id) ?? BASEMAPS.find((item) => item.id === DEFAULT_BASEMAP_ID)!;
  return new Basemap({ baseLayers: [new TileLayer({ url: def.url })], title: def.label, id: def.id });
}

export class MapController {
  private panes: (Pane | null)[] = [null, null];
  private config: MapConfig | null = null;
  private coverageData = new Map<string, CoverageRings>();
  private markerPoint: LonLat | null = null;
  private stationList: LiveStation[] = [];
  private selectedStationId: string | null = null;
  private swipe: Swipe | null = null;
  private swipeKey = '';
  private activePane = 0;
  private currentRendererKey = '';
  private destroyed = false;

  constructor(private readonly events: MapEvents) {}

  /** Create the main map (index 0) or the second side-by-side map (index 1). */
  attach(index: 0 | 1, container: HTMLDivElement, initial: { center: LonLat; zoom: number }): void {
    if (this.panes[index] || this.destroyed) return;
    const basemapId = this.config?.basemapId ?? DEFAULT_BASEMAP_ID;
    const coverage = new GraphicsLayer({ title: 'Survey coverage', listMode: 'hide' });
    const marker = new GraphicsLayer({ title: 'Selected location', listMode: 'hide' });
    const stations = new GraphicsLayer({ title: 'Live NOAA stations', listMode: 'hide' });
    const map = new EsriMap({ basemap: makeBasemap(basemapId), layers: [coverage, marker, stations] });

    const first = this.panes[0];
    const view = new MapView({
      container,
      map,
      // Set explicitly so the map still works if the background map fails to load.
      spatialReference: { wkid: 102100 },
      center: first ? first.view.center : [initial.center.lon, initial.center.lat],
      zoom: first ? first.view.zoom : initial.zoom,
      constraints: {
        // Standard Web Mercator zoom levels, so zoom range does not depend on the basemap.
        lods: TileInfo.create().lods,
        minZoom: 7,
        maxZoom: 21,
        rotationEnabled: false,
      },
      popupEnabled: false,
    });
    view.ui.add(new ScaleBar({ view, unit: 'dual' }), 'bottom-left');

    const pane: Pane = { map, view, coverage, marker, stations, layers: new Map(), bayFloor: null, basemapId, handles: [], container };
    this.panes[index] = pane;

    // Track which map the user is driving, so the other one follows it.
    const activate = () => {
      this.activePane = index;
    };
    for (const type of ['pointerdown', 'pointerenter', 'wheel', 'focusin', 'touchstart'] as const) {
      container.addEventListener(type, activate, { passive: true });
    }
    pane.handles.push({
      remove: () => {
        for (const type of ['pointerdown', 'pointerenter', 'wheel', 'focusin', 'touchstart'] as const) {
          container.removeEventListener(type, activate);
        }
      },
    });

    pane.handles.push(
      view.on('click', async (event) => {
        // A click on a station marker selects the station, not the ground under it.
        if (this.stationList.length > 0) {
          try {
            const hit = await view.hitTest(event, { include: [pane.stations] });
            for (const result of hit.results) {
              const id = (result as { graphic?: { attributes?: { stationId?: unknown } } }).graphic?.attributes?.stationId;
              if (typeof id === 'string') {
                this.events.onStationClick(id);
                return;
              }
            }
          } catch {
            /* fall through to an elevation click */
          }
        }
        const point = event.mapPoint;
        if (point && point.longitude != null && point.latitude != null) {
          this.events.onClick({ lon: point.longitude, lat: point.latitude });
        }
      }),
      view.on('pointer-move', (event) => {
        const point = view.toMap({ x: event.x, y: event.y });
        this.events.onPointerMove(
          point && point.longitude != null && point.latitude != null ? { lon: point.longitude, lat: point.latitude } : null,
        );
      }),
      view.on('pointer-leave', () => this.events.onPointerMove(null)),
      view.on('layerview-create-error', (event) => {
        const failed = event.layer as unknown as ImageryLayer;
        const sourceId = failed === pane.bayFloor ? BAY_FLOOR.source.id : this.sourceIdForLayer(pane, failed);
        if (sourceId) this.events.onLayerError(sourceId, describeError(event.error));
      }),
      // Keep the two maps on the same center, zoom and orientation.
      reactiveUtils.watch(
        () => view.viewpoint,
        (viewpoint) => {
          if (this.activePane !== index || !viewpoint) return;
          const other = this.panes[index === 0 ? 1 : 0];
          if (other && other.view.ready) other.view.viewpoint = viewpoint.clone();
        },
      ),
      reactiveUtils.watch(
        () => this.panes.some((p) => p?.view.updating),
        (updating) => this.events.onUpdating(Boolean(updating)),
      ),
    );

    if (index === 0) {
      pane.handles.push(
        reactiveUtils.watch(
          () => [view.stationary, view.center, view.zoom] as const,
          ([stationary, center, zoom]) => {
            if (stationary && center && center.longitude != null && center.latitude != null) {
              this.events.onViewChange({ lon: center.longitude, lat: center.latitude }, zoom);
            }
          },
        ),
      );
    }

    if (this.config) this.apply(this.config);
    this.drawMarker();
    this.drawStations();
  }

  /** Remove the second map when the user leaves side-by-side mode. */
  detach(index: 1): void {
    const pane = this.panes[index];
    if (!pane) return;
    pane.handles.forEach((handle) => handle.remove());
    pane.view.destroy();
    this.panes[index] = null;
    this.activePane = 0;
  }

  /** Apply the current selections to every map. Safe to call often. */
  apply(config: MapConfig): void {
    this.config = config;
    const key = rendererKey(config.style, config.rangeId);
    const rendererChanged = key !== this.currentRendererKey;
    this.currentRendererKey = key;

    const assignment: ElevationDataset[][] = [[], []];
    switch (config.mode) {
      case 'single':
        assignment[0] = [config.modern];
        break;
      case 'switch':
        assignment[0] = [config.switchShow === 'historical' ? config.historical : config.modern];
        break;
      case 'swipe':
        assignment[0] = [config.historical, config.modern];
        break;
      case 'side':
        assignment[0] = [config.historical];
        assignment[1] = [config.modern];
        break;
    }

    this.panes.forEach((pane, index) => {
      if (!pane) return;
      if (pane.basemapId !== config.basemapId) {
        pane.map.basemap = makeBasemap(config.basemapId);
        pane.basemapId = config.basemapId;
      }
      const wanted = new Set<string>();
      for (const dataset of assignment[index]) {
        for (const source of dataset.sources) {
          wanted.add(source.id);
          this.ensureLayer(pane, source, dataset, config);
        }
      }
      this.applyBayFloor(pane, config);
      pane.layers.forEach((layer, sourceId) => {
        layer.visible = wanted.has(sourceId);
        layer.opacity = config.opacity;
        if (rendererChanged) layer.renderer = buildRenderer(config.style, config.rangeId);
      });
    });

    this.updateSwipe(config);
    this.drawCoverage();
  }

  private ensureLayer(pane: Pane, source: ServiceSource, dataset: ElevationDataset, config: MapConfig): void {
    if (pane.layers.has(source.id)) return;
    const layer = new ImageryLayer({
      url: source.url,
      title: `${dataset.displayName} - ${source.label}`,
      // LERC returns real elevation values for the visible area only.
      // The browser colors them with the fixed range in renderers.ts.
      format: 'lerc',
      renderer: buildRenderer(config.style, config.rangeId),
      opacity: config.opacity,
      visible: false,
      copyright: dataset.attribution,
    });
    pane.layers.set(source.id, layer);
    // Index 0 keeps elevation under the coverage outlines and the marker.
    pane.map.add(layer, 0);
    layer
      .load()
      .then(() => this.events.onLayerReady(source.id))
      .catch((error: unknown) => this.events.onLayerError(source.id, describeError(error)));
  }

  /**
   * NOAA bay-floor layer. It sits above the LiDAR layers and shows only
   * cells at or below the configured height, so water gets bay-floor
   * colors and land keeps its LiDAR colors.
   */
  private applyBayFloor(pane: Pane, config: MapConfig): void {
    if (!config.showBayFloor) {
      if (pane.bayFloor) pane.bayFloor.visible = false;
      return;
    }
    if (!pane.bayFloor) {
      const stops = BAY_FLOOR.colorStops;
      const ramps: AlgorithmicColorRamp[] = [];
      for (let i = 0; i < stops.length - 1; i += 1) {
        ramps.push(new AlgorithmicColorRamp({ algorithm: 'lab-lch', fromColor: new Color(stops[i]), toColor: new Color(stops[i + 1]) }));
      }
      const { rangeMin: min, rangeMax: max } = BAY_FLOOR;
      const layer = new ImageryLayer({
        url: BAY_FLOOR.source.url,
        title: BAY_FLOOR.displayName,
        format: 'lerc',
        // Server-side Mask: keep only cells at or below the threshold.
        rasterFunction: new RasterFunction({
          functionName: 'Mask',
          functionArguments: { NoDataValues: [], IncludedRanges: [-12000, BAY_FLOOR.showAtOrBelow], NoDataInterpretation: 0 },
        }),
        renderer: new RasterStretchRenderer({
          stretchType: 'min-max',
          customStatistics: [{ min, max, avg: (min + max) / 2, stddev: (max - min) / 4 }],
          dynamicRangeAdjustment: false,
          useGamma: false,
          computeGamma: false,
          colorRamp: new MultipartColorRamp({ colorRamps: ramps }),
        }),
        copyright: BAY_FLOOR.attribution,
      });
      pane.bayFloor = layer;
      // Just under the coverage outlines and the marker, above every LiDAR layer.
      pane.map.add(layer, Math.max(0, pane.map.layers.length - 3));
      layer
        .load()
        .then(() => this.events.onLayerReady(BAY_FLOOR.source.id))
        .catch((error: unknown) => this.events.onLayerError(BAY_FLOOR.source.id, describeError(error)));
    }
    pane.bayFloor.visible = true;
    pane.bayFloor.opacity = config.opacity;
  }

  /** Drop a failed layer and try again. */
  retry(sourceId: string): void {
    if (sourceId === BAY_FLOOR.source.id) {
      for (const pane of this.panes) {
        if (pane?.bayFloor) {
          pane.map.remove(pane.bayFloor);
          pane.bayFloor.destroy();
          pane.bayFloor = null;
        }
      }
      if (this.config) this.apply(this.config);
      return;
    }
    for (const pane of this.panes) {
      const layer = pane?.layers.get(sourceId);
      if (pane && layer) {
        pane.map.remove(layer);
        layer.destroy();
        pane.layers.delete(sourceId);
      }
    }
    this.swipeKey = '';
    if (this.config) this.apply(this.config);
  }

  private updateSwipe(config: MapConfig): void {
    const pane = this.panes[0];
    if (!pane) return;
    const key = config.mode === 'swipe' ? `${config.historical.id}|${config.modern.id}` : '';
    if (key === this.swipeKey) return;
    if (this.swipe) {
      pane.view.ui.remove(this.swipe);
      this.swipe.destroy();
      this.swipe = null;
    }
    this.swipeKey = key;
    if (!key) return;
    const pick = (dataset: ElevationDataset) =>
      dataset.sources.map((source) => pane.layers.get(source.id)).filter((layer): layer is ImageryLayer => Boolean(layer));
    this.swipe = new Swipe({
      view: pane.view,
      leadingLayers: pick(config.historical),
      trailingLayers: pick(config.modern),
      direction: 'horizontal',
      position: 50,
    });
    pane.view.ui.add(this.swipe);
  }

  setCoverage(sourceId: string, coverage: CoverageRings): void {
    this.coverageData.set(sourceId, coverage);
    this.drawCoverage();
  }

  private drawCoverage(): void {
    const config = this.config;
    if (!config) return;
    const sameDataset = config.modern.id === config.historical.id;
    const entries: { dataset: ElevationDataset; role: 'modern' | 'historical' }[] = [{ dataset: config.modern, role: 'modern' }];
    if (config.mode !== 'single' && !sameDataset) entries.push({ dataset: config.historical, role: 'historical' });

    for (const pane of this.panes) {
      if (!pane) continue;
      pane.coverage.removeAll();
      if (!config.showCoverage) continue;
      for (const { dataset, role } of entries) {
        for (const source of dataset.sources) {
          const data = this.coverageData.get(source.id);
          if (!data) continue;
          pane.coverage.add(
            new Graphic({
              geometry: new Polygon({ rings: data.rings, spatialReference: { wkid: 4326 } }),
              symbol: new SimpleFillSymbol({
                color: [0, 0, 0, 0],
                outline: {
                  color: role === 'modern' ? MODERN_OUTLINE : HISTORICAL_OUTLINE,
                  width: 2,
                  // Line pattern differs too, so the outlines do not rely on color alone.
                  style: role === 'modern' ? 'solid' : 'dash',
                },
              }),
            }),
          );
        }
      }
    }
  }

  /** Show live NOAA stations. Pass an empty list to hide them. */
  setStations(list: LiveStation[], selectedId: string | null): void {
    this.stationList = list;
    this.selectedStationId = selectedId;
    this.drawStations();
  }

  private drawStations(): void {
    for (const pane of this.panes) {
      if (!pane) continue;
      pane.stations.removeAll();
      for (const station of this.stationList) {
        // The first matching kind in the configured order sets the marker shape.
        const kind = STATION_KINDS.find((item) => station.kinds.includes(item.kind)) ?? STATION_KINDS[0];
        const selected = station.id === this.selectedStationId;
        pane.stations.add(
          new Graphic({
            geometry: new Point({ longitude: station.lon, latitude: station.lat }),
            attributes: { stationId: station.id },
            symbol: new SimpleMarkerSymbol({
              style: kind.marker,
              size: selected ? 20 : 14,
              color: selected ? [255, 191, 0, 1] : [255, 255, 255, 1],
              outline: { color: [20, 24, 29, 1], width: selected ? 3 : 2 },
            }),
          }),
        );
      }
    }
  }

  setMarker(point: LonLat | null): void {
    this.markerPoint = point;
    this.drawMarker();
  }

  private drawMarker(): void {
    for (const pane of this.panes) {
      if (!pane) continue;
      pane.marker.removeAll();
      if (!this.markerPoint) continue;
      pane.marker.add(
        new Graphic({
          geometry: new Point({ longitude: this.markerPoint.lon, latitude: this.markerPoint.lat }),
          symbol: new SimpleMarkerSymbol({
            style: 'cross',
            size: 18,
            color: [255, 255, 255, 1],
            outline: { color: [0, 0, 0, 1], width: 3 },
          }),
        }),
      );
      pane.marker.add(
        new Graphic({
          geometry: new Point({ longitude: this.markerPoint.lon, latitude: this.markerPoint.lat }),
          symbol: new SimpleMarkerSymbol({
            style: 'circle',
            size: 22,
            color: [0, 0, 0, 0],
            outline: { color: [255, 255, 255, 1], width: 2 },
          }),
        }),
      );
    }
  }

  goTo(point: LonLat, zoom?: number): void {
    const pane = this.panes[0];
    if (!pane) return;
    this.activePane = 0;
    pane.view
      .goTo({ center: [point.lon, point.lat], ...(zoom != null ? { zoom } : {}) }, { duration: 600 })
      .catch(() => undefined);
  }

  /** Capture each visible map as a canvas, for image export and printing. */
  async capture(): Promise<HTMLCanvasElement[]> {
    const canvases: HTMLCanvasElement[] = [];
    for (const pane of this.panes) {
      if (!pane) continue;
      const shot = await pane.view.takeScreenshot({ format: 'png' });
      const canvas = document.createElement('canvas');
      canvas.width = shot.data.width;
      canvas.height = shot.data.height;
      canvas.getContext('2d')?.putImageData(shot.data, 0, 0);
      canvases.push(canvas);
    }
    return canvases;
  }

  private sourceIdForLayer(pane: Pane, layer: ImageryLayer): string | null {
    for (const [sourceId, candidate] of pane.layers) {
      if (candidate === layer) return sourceId;
    }
    return null;
  }

  destroy(): void {
    this.destroyed = true;
    this.swipe?.destroy();
    this.swipe = null;
    this.panes.forEach((pane) => {
      pane?.handles.forEach((handle) => handle.remove());
      pane?.view.destroy();
    });
    this.panes = [null, null];
  }
}

function describeError(error: unknown): string {
  if (error && typeof error === 'object') {
    const candidate = error as { message?: unknown; details?: { httpStatus?: unknown } };
    const status = candidate.details?.httpStatus;
    if (typeof candidate.message === 'string' && candidate.message) {
      return typeof status === 'number' ? `${candidate.message} (HTTP ${status})` : candidate.message;
    }
  }
  return 'The elevation service did not load.';
}
