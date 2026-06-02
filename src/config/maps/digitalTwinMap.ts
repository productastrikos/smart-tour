import { ScatterplotLayer, ColumnLayer, TextLayer } from '@deck.gl/layers';
import type { PageMapConfig, LayerBuilder, TourismParticle } from './types';
import { CITY_NODES, TOURISM_ROUTES, AIRPORTS } from './sharedData';
import { roadNetworkLayers } from './sharedLayers';
import { bezierPoint, ctrlPoint } from './overviewMap';

export const DIGITAL_TWIN_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 7.8, pitch: 55, bearing: -18 },
  accent: '#06B6D4',
  title: 'Digital Twin Simulation',
  subtitle: 'Predictive demand modelling & infrastructure capacity',
  particles: 'tourism',
  cssOverlay: 'grid-heavy',
};

const FORECAST_NODES = [
  { coordinates: [-84.08, 9.93]  as [number,number], demand: 0.92, infra: 0.78, name: 'San José',    color: [0,200,107]   as [number,number,number] },
  { coordinates: [-84.70, 10.46] as [number,number], demand: 0.80, infra: 0.68, name: 'Arenal',      color: [59,130,246]  as [number,number,number] },
  { coordinates: [-84.82, 10.30] as [number,number], demand: 0.75, infra: 0.82, name: 'Monteverde',  color: [245,158,11]  as [number,number,number] },
  { coordinates: [-84.14, 9.39]  as [number,number], demand: 0.96, infra: 0.94, name: 'M. Antonio',  color: [239,68,68]   as [number,number,number] },
  { coordinates: [-85.84, 10.30] as [number,number], demand: 0.65, infra: 0.58, name: 'Tamarindo',   color: [0,200,107]   as [number,number,number] },
  { coordinates: [-83.55, 8.54]  as [number,number], demand: 0.55, infra: 0.44, name: 'Corcovado',   color: [139,92,246]  as [number,number,number] },
  { coordinates: [-84.23, 10.22] as [number,number], demand: 0.70, infra: 0.62, name: 'Poás',        color: [6,182,212]   as [number,number,number] },
  { coordinates: [-83.51, 10.54] as [number,number], demand: 0.60, infra: 0.55, name: 'Tortuguero',  color: [16,185,129]  as [number,number,number] },
];

const ROUTES_WITH_CTRL = TOURISM_ROUTES.map(r => ({
  ...r, ctrl: ctrlPoint(r.from, r.to, 0.22),
}));

export const buildDigitalTwinLayers: LayerBuilder = ({ visitorScale, tourismParticles, particleTick }) => {
  const beamHeight = 80000 * visitorScale;
  const lys = [];

  // ── Road network (cyan infrastructure mesh) — the digital grid ────────
  lys.push(...roadNetworkLayers('dt', [6, 182, 212], 22, 95));

  // Capacity influence zones (large, very transparent soft glows)
  lys.push(new ScatterplotLayer({
    id: 'dt-influence-zone', data: FORECAST_NODES,
    getPosition: (d: typeof FORECAST_NODES[0]) => d.coordinates,
    getRadius: (d: typeof FORECAST_NODES[0]) => d.demand * 55000,
    getFillColor: (d: typeof FORECAST_NODES[0]) => [...d.color, Math.round(d.demand * 14)] as [number,number,number,number],
    getLineColor: (d: typeof FORECAST_NODES[0]) => [...d.color, Math.round(d.demand * 30)] as [number,number,number,number],
    stroked: true, lineWidthMinPixels: 0.8, radiusUnits: 'meters',
  }));

  // Infrastructure load rings (capacity rings around destinations)
  lys.push(new ScatterplotLayer({
    id: 'dt-infra-ring', data: FORECAST_NODES,
    getPosition: (d: typeof FORECAST_NODES[0]) => d.coordinates,
    getRadius: (d: typeof FORECAST_NODES[0]) => d.infra * 22000,
    getFillColor: [0,0,0,0],
    getLineColor: (d: typeof FORECAST_NODES[0]) => [...d.color, 80] as [number,number,number,number],
    stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters', filled: false,
  }));

  // Airports
  lys.push(new ScatterplotLayer({
    id: 'dt-apt', data: AIRPORTS,
    getPosition: (d: typeof AIRPORTS[0]) => d.coordinates,
    getRadius: 9000, getFillColor: [139,92,246,180],
    getLineColor: [200,150,255,220], stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
  }));

  // ── Forecast demand LIGHT BEAMS — thin vertical beams, not cylinders ──
  // Outer glow aura (wide, very transparent — the bloom effect)
  lys.push(new ColumnLayer({
    id: 'dt-beam-aura', data: FORECAST_NODES,
    getPosition: (d: typeof FORECAST_NODES[0]) => d.coordinates,
    getElevation: (d: typeof FORECAST_NODES[0]) => d.demand * beamHeight * 0.9,
    getFillColor: (d: typeof FORECAST_NODES[0]) => [...d.color, 22] as [number,number,number,number],
    getLineColor: [0,0,0,0],
    diskResolution: 32, radius: 6000, radiusUnits: 'meters', extruded: true,
  }));
  // Mid glow ring
  lys.push(new ColumnLayer({
    id: 'dt-beam-mid', data: FORECAST_NODES,
    getPosition: (d: typeof FORECAST_NODES[0]) => d.coordinates,
    getElevation: (d: typeof FORECAST_NODES[0]) => d.demand * beamHeight * 1.05,
    getFillColor: (d: typeof FORECAST_NODES[0]) => [...d.color, 55] as [number,number,number,number],
    getLineColor: [0,0,0,0],
    diskResolution: 32, radius: 2200, radiusUnits: 'meters', extruded: true,
  }));
  // Core beam (thin, bright — the actual light beam)
  lys.push(new ColumnLayer({
    id: 'dt-beam-core', data: FORECAST_NODES,
    getPosition: (d: typeof FORECAST_NODES[0]) => d.coordinates,
    getElevation: (d: typeof FORECAST_NODES[0]) => d.demand * beamHeight,
    getFillColor: (d: typeof FORECAST_NODES[0]) => [...d.color, 200] as [number,number,number,number],
    getLineColor: (d: typeof FORECAST_NODES[0]) => [...d.color, 255] as [number,number,number,number],
    diskResolution: 32, radius: 900, radiusUnits: 'meters', extruded: true, stroked: true,
    lineWidthMinPixels: 1,
  }));

  // City base nodes
  lys.push(new ScatterplotLayer({
    id: 'dt-city-base', data: CITY_NODES,
    getPosition: (d: typeof CITY_NODES[0]) => d.coordinates,
    getRadius: (d: typeof CITY_NODES[0]) => d.pop * 5500,
    getFillColor: [6,182,212,180],
    getLineColor: [6,182,212,255],
    stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
  }));

  // Beam tip cap (glowing dot at beam apex)
  lys.push(new ScatterplotLayer({
    id: 'dt-beam-tip', data: FORECAST_NODES,
    getPosition: (d: typeof FORECAST_NODES[0]) => d.coordinates,
    getRadius: 5500,
    getFillColor: (d: typeof FORECAST_NODES[0]) => [...d.color, 240] as [number,number,number,number],
    getLineColor: [255,255,255,180],
    stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
  }));

  // ── Animated flow particles along tourism routes ──────────────────────
  const pData = tourismParticles.map((p: TourismParticle) => {
    const r = ROUTES_WITH_CTRL[p.ri % ROUTES_WITH_CTRL.length];
    const pos = bezierPoint(p.t, r.from, r.ctrl, r.to);
    const alpha = Math.sin(p.t * Math.PI) * 160 + 40;
    return {
      coordinates: pos,
      color: [...r.color, Math.round(alpha)] as [number,number,number,number],
      sz: 1.2 + p.t * 2,
    };
  });
  lys.push(new ScatterplotLayer({
    id: 'dt-particles', data: pData,
    getPosition: (d: typeof pData[0]) => d.coordinates,
    getRadius: (d: typeof pData[0]) => d.sz,
    getFillColor: (d: typeof pData[0]) => d.color,
    radiusMinPixels: 1.5, radiusMaxPixels: 4,
    updateTriggers: { all: [particleTick] },
  }));

  // Demand % labels floating above beams
  lys.push(new TextLayer({
    id: 'dt-labels', data: FORECAST_NODES,
    getPosition: (d: typeof FORECAST_NODES[0]) => [...d.coordinates, d.demand * beamHeight + 8000] as [number,number,number],
    getText: (d: typeof FORECAST_NODES[0]) => `${d.name}\n${Math.round(d.demand * 100)}%`,
    getSize: 12, getColor: (d: typeof FORECAST_NODES[0]) => [...d.color, 240] as [number,number,number,number],
    getPixelOffset: [0, -10], fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
