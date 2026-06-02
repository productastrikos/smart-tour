import { ScatterplotLayer, ArcLayer, PathLayer, TextLayer, PolygonLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import type { PageMapConfig, LayerBuilder, TourismParticle } from './types';
import { TOURISM_ROUTES, CITY_NODES, AIRPORTS, ROAD_SEGMENTS, CARBON_HEX_GRID } from './sharedData';
import densityData from '../../data/tourist_density_points.json';

type HexCell = typeof CARBON_HEX_GRID[0];

function carbonFill(impact: number): [number,number,number,number] {
  if (impact < 0.35) return [16,  185, 129, Math.round(impact * 180 + 25)];
  if (impact < 0.65) return [234, 179, 8,   Math.round(impact * 160 + 35)];
  return                    [239, 68,  68,  Math.round(impact * 150 + 45)];
}
function carbonLine(impact: number): [number,number,number,number] {
  const c = carbonFill(impact);
  return [c[0], c[1], c[2], Math.round(impact * 100 + 30)];
}

export const OVERVIEW_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 8, pitch: 40, bearing: -8 },
  accent: '#00A86B',
  title: 'Tourism Situation Awareness',
  subtitle: 'Real-time visitor activity across Costa Rica',
  particles: 'tourism',
  cssOverlay: 'grid',
};

export function bezierPoint(t: number, p0: [number,number], ctrl: [number,number], p2: [number,number]): [number,number] {
  const u = 1 - t;
  return [u*u*p0[0]+2*u*t*ctrl[0]+t*t*p2[0], u*u*p0[1]+2*u*t*ctrl[1]+t*t*p2[1]];
}

export function ctrlPoint(from: [number,number], to: [number,number], bend = 0.28): [number,number] {
  const dx = to[0]-from[0]; const dy = to[1]-from[1];
  return [(from[0]+to[0])/2+dy*bend, (from[1]+to[1])/2-dx*bend];
}

const ROUTES_WITH_CTRL = TOURISM_ROUTES.map(r => ({
  ...r, ctrl: ctrlPoint(r.from, r.to),
}));

export const HEATMAP_COLORS: [number,number,number,number][] = [
  [5,20,60,25], [0,60,180,80], [0,200,107,160],
  [255,210,0,210], [255,100,0,240], [255,20,20,255],
];

// Roads are colored by live congestion — the actual operational signal.
// Green = free flow (good for tourism), Red = severe congestion (impacts visitor experience).
type RoadSeg = typeof ROAD_SEGMENTS[0];
function roadColor(congestion: number, alpha: number): [number,number,number,number] {
  if (congestion < 0.40) return [34,  197, 94,  alpha];  // free flow
  if (congestion < 0.60) return [234, 179, 8,   alpha];  // moderate
  if (congestion < 0.80) return [249, 115, 22,  alpha];  // heavy
  return                        [239, 68,  68,  alpha];  // severe
}

export const buildOverviewLayers: LayerBuilder = ({ activeLayers, visitorScale, tourismParticles, particleTick }) => {
  const scaledDensity = densityData.points.map(p => ({
    coordinates: p.coordinates as [number,number], weight: p.weight * visitorScale,
  }));

  const lys = [];

  // ── Road network colored by live congestion ────────────────────────────
  // Glow pass (wide, transparent) + core line (narrow, opaque)
  // Color encoding: green=free flow, yellow=moderate, orange=heavy, red=severe
  lys.push(
    new PathLayer({
      id: 'ov-road-glow', data: ROAD_SEGMENTS,
      getPath: (d: RoadSeg) => d.path,
      getColor: (d: RoadSeg) => roadColor(d.congestion, 18),
      getWidth: 10, widthUnits: 'pixels',
    }),
    new PathLayer({
      id: 'ov-road-core', data: ROAD_SEGMENTS,
      getPath: (d: RoadSeg) => d.path,
      getColor: (d: RoadSeg) => roadColor(d.congestion, 85),
      getWidth: 1.5, widthUnits: 'pixels',
    })
  );

  // Congestion labels only on heavy/severe roads (operator needs to see these)
  lys.push(new TextLayer({
    id: 'ov-road-lbl',
    data: ROAD_SEGMENTS.filter(d => d.congestion >= 0.70),
    getPosition: (d: RoadSeg) => {
      const mid = Math.floor(d.path.length / 2);
      return [...d.path[mid], 0] as [number,number,number];
    },
    getText: (d: RoadSeg) => `${Math.round(d.congestion * 100)}%`,
    getSize: 10,
    getColor: (d: RoadSeg) => roadColor(d.congestion, 230),
    getPixelOffset: [0, 12],
    fontWeight: 700, fontFamily: 'Inter, sans-serif',
  }));

  // ── Carbon footprint hexagon grid ─────────────────────────────────────
  // Shows CO₂ impact per region: green=low, yellow=medium, red=high.
  // Toggled via the "Carbon Impact" layer switch in the layer control.
  if (activeLayers.includes('carbonFootprint')) {
    lys.push(new PolygonLayer({
      id: 'ov-carbon-hex', data: CARBON_HEX_GRID,
      getPolygon: (d: HexCell) => d.polygon as unknown as number[][],
      getFillColor: (d: HexCell) => carbonFill(d.impact),
      getLineColor: (d: HexCell) => carbonLine(d.impact),
      lineWidthMinPixels: 0.4,
      stroked: true, filled: true,
    }));
  }

  // City glow halos
  lys.push(new ScatterplotLayer({
    id: 'ov-city-glow', data: CITY_NODES,
    getPosition: (d: typeof CITY_NODES[0]) => d.coordinates,
    getRadius: (d: typeof CITY_NODES[0]) => d.pop * 18000,
    getFillColor: [0,200,255,12], radiusUnits: 'meters',
  }));

  // Dense heatmap (tourist density)
  if (activeLayers.includes('touristDensity')) {
    lys.push(new HeatmapLayer({
      id: 'ov-heatmap', data: scaledDensity,
      getPosition: (d: typeof scaledDensity[0]) => d.coordinates,
      getWeight: (d: typeof scaledDensity[0]) => d.weight,
      colorRange: HEATMAP_COLORS, intensity: 2.8, threshold: 0.04, radiusPixels: 65,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any));
  }

  // Tourist flow arcs (glow + core)
  if (activeLayers.includes('touristFlow')) {
    lys.push(
      new ArcLayer({
        id: 'ov-arc-glow', data: ROUTES_WITH_CTRL,
        getSourcePosition: (d: typeof ROUTES_WITH_CTRL[0]) => d.from,
        getTargetPosition: (d: typeof ROUTES_WITH_CTRL[0]) => d.to,
        getSourceColor: (d: typeof ROUTES_WITH_CTRL[0]) => [...d.color, 45] as [number,number,number,number],
        getTargetColor: (d: typeof ROUTES_WITH_CTRL[0]) => [...d.color, 10] as [number,number,number,number],
        getWidth: (d: typeof ROUTES_WITH_CTRL[0]) => Math.sqrt(d.flow) / 4.5,
        widthMinPixels: 5, widthMaxPixels: 18,
      }),
      new ArcLayer({
        id: 'ov-arc-core', data: ROUTES_WITH_CTRL,
        getSourcePosition: (d: typeof ROUTES_WITH_CTRL[0]) => d.from,
        getTargetPosition: (d: typeof ROUTES_WITH_CTRL[0]) => d.to,
        getSourceColor: (d: typeof ROUTES_WITH_CTRL[0]) => [...d.color, 210] as [number,number,number,number],
        getTargetColor: (d: typeof ROUTES_WITH_CTRL[0]) => [...d.color, 55] as [number,number,number,number],
        getWidth: (d: typeof ROUTES_WITH_CTRL[0]) => Math.sqrt(d.flow) / 9,
        widthMinPixels: 1.5, widthMaxPixels: 6,
      })
    );

    // Traveling particles along arcs
    const pData = tourismParticles.map((p: TourismParticle) => {
      const r = ROUTES_WITH_CTRL[p.ri % ROUTES_WITH_CTRL.length];
      const pos = bezierPoint(p.t, r.from, r.ctrl, r.to);
      const alpha = Math.sin(p.t * Math.PI) * 200 + 55;
      return { coordinates: pos, color: [...r.color, Math.round(alpha)] as [number,number,number,number], sz: 1.5 + p.t * 2.5 };
    });
    lys.push(new ScatterplotLayer({
      id: 'ov-particles', data: pData,
      getPosition: (d: typeof pData[0]) => d.coordinates,
      getRadius: (d: typeof pData[0]) => d.sz,
      getFillColor: (d: typeof pData[0]) => d.color,
      radiusMinPixels: 2, radiusMaxPixels: 5,
      updateTriggers: { all: [particleTick] },
    }));
  }

  // Attraction cluster halos
  if (activeLayers.includes('attractions')) {
    const ATTRACTION_NODES = [
      { coordinates: [-84.70,10.46] as [number,number], utilization: 72, name: 'Arenal' },
      { coordinates: [-84.82,10.30] as [number,number], utilization: 68, name: 'Monteverde' },
      { coordinates: [-84.14,9.39]  as [number,number], utilization: 91, name: 'Manuel Antonio' },
      { coordinates: [-85.84,10.30] as [number,number], utilization: 65, name: 'Tamarindo' },
      { coordinates: [-83.55,8.54]  as [number,number], utilization: 52, name: 'Corcovado' },
      { coordinates: [-83.51,10.54] as [number,number], utilization: 60, name: 'Tortuguero' },
      { coordinates: [-84.23,10.22] as [number,number], utilization: 70, name: 'Poás' },
      { coordinates: [-84.63,9.62]  as [number,number], utilization: 78, name: 'Jacó' },
      { coordinates: [-82.83,9.73]  as [number,number], utilization: 55, name: 'Cahuita' },
      { coordinates: [-85.65,9.98]  as [number,number], utilization: 58, name: 'Nosara' },
    ];
    const capColor = (u: number): [number,number,number,number] =>
      u > 85 ? [239,68,68,150] : u > 68 ? [249,115,22,135] : [34,197,94,125];

    lys.push(
      new ScatterplotLayer({
        id: 'ov-cluster-glow', data: ATTRACTION_NODES,
        getPosition: (d: typeof ATTRACTION_NODES[0]) => d.coordinates,
        getRadius: (d: typeof ATTRACTION_NODES[0]) => 12000 + d.utilization * 60,
        getFillColor: (d: typeof ATTRACTION_NODES[0]) => { const c=capColor(d.utilization); return [c[0],c[1],c[2],20] as [number,number,number,number]; },
        getLineColor: (d: typeof ATTRACTION_NODES[0]) => capColor(d.utilization),
        stroked: true, lineWidthMinPixels: 1.2, radiusUnits: 'meters',
      }),
      new ScatterplotLayer({
        id: 'ov-cluster-core', data: ATTRACTION_NODES,
        getPosition: (d: typeof ATTRACTION_NODES[0]) => d.coordinates,
        getRadius: 4500,
        getFillColor: (d: typeof ATTRACTION_NODES[0]) => capColor(d.utilization),
        stroked: false, radiusUnits: 'meters',
      }),
      new TextLayer({
        id: 'ov-cluster-lbl', data: ATTRACTION_NODES,
        getPosition: (d: typeof ATTRACTION_NODES[0]) => [...d.coordinates, 0] as [number,number,number],
        getText: (d: typeof ATTRACTION_NODES[0]) => `${d.name}\n${d.utilization}%`,
        getSize: 10, getColor: [220,255,220,210],
        getPixelOffset: [0,-30], fontWeight: 700, fontFamily: 'Inter, sans-serif',
        getTextAnchor: 'middle' as const,
      })
    );
  }

  // Airports
  if (activeLayers.includes('transportation')) {
    lys.push(
      new ScatterplotLayer({
        id: 'ov-apt-glow', data: AIRPORTS,
        getPosition: (d: typeof AIRPORTS[0]) => d.coordinates,
        getRadius: 14000, getFillColor: [139,92,246,30],
        getLineColor: [180,130,255,100], stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
      }),
      new ScatterplotLayer({
        id: 'ov-apt-core', data: AIRPORTS,
        getPosition: (d: typeof AIRPORTS[0]) => d.coordinates,
        getRadius: 5500, getFillColor: [139,92,246,220],
        getLineColor: [220,180,255,255], stroked: true, lineWidthMinPixels: 2, radiusUnits: 'meters',
      }),
      new TextLayer({
        id: 'ov-apt-lbl', data: AIRPORTS,
        getPosition: (d: typeof AIRPORTS[0]) => [...d.coordinates, 0] as [number,number,number],
        getText: (d: typeof AIRPORTS[0]) => `✈ ${d.code}`,
        getSize: 13, getColor: [200,160,255,220], getPixelOffset: [0,-24],
        fontWeight: 800, fontFamily: 'Inter, sans-serif',
      })
    );
  }

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
