import { ScatterplotLayer, PolygonLayer, TextLayer } from '@deck.gl/layers';
import type { PageMapConfig, LayerBuilder } from './types';
import { NATIONAL_PARKS, WILDLIFE_CORRIDORS, CARBON_HEX_GRID } from './sharedData';
import { roadNetworkLayers } from './sharedLayers';

export const SUSTAINABILITY_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 7.8, pitch: 30, bearing: 5 },
  accent: '#10B981',
  title: 'Environmental Intelligence',
  subtitle: 'Protected areas, carbon impact & ecological monitoring',
  particles: 'none',
  cssOverlay: 'none',
};

// Eco-tourism sites
const ECO_SITES = [
  { coordinates: [-84.70, 10.46] as [number,number], name: 'Arenal Observatory',   score: 92 },
  { coordinates: [-84.82, 10.30] as [number,number], name: 'Monteverde Station',   score: 96 },
  { coordinates: [-84.14, 9.39]  as [number,number], name: 'M.Antonio Eco Lodge',  score: 88 },
  { coordinates: [-83.55, 8.54]  as [number,number], name: 'Corcovado Research',   score: 98 },
  { coordinates: [-83.51, 10.54] as [number,number], name: 'Tortuguero Conserv.',  score: 94 },
  { coordinates: [-82.95, 9.82]  as [number,number], name: 'Cahuita Marine Res.',  score: 90 },
  { coordinates: [-85.90, 10.75] as [number,number], name: 'Santa Rosa Reserve',   score: 86 },
  { coordinates: [-83.60, 9.50]  as [number,number], name: 'Chirripó Trekking',    score: 93 },
];

// Marine protected zones
const MARINE_ZONES = [
  { coordinates: [-84.65, 9.35]  as [number,number], r: 22000, name: 'Pacific Marine Reserve' },
  { coordinates: [-82.85, 9.75]  as [number,number], r: 18000, name: 'Caribbean Reef Zone' },
  { coordinates: [-85.75, 10.50] as [number,number], r: 20000, name: 'Santa Rosa Marine' },
  { coordinates: [-83.25, 10.60] as [number,number], r: 15000, name: 'Tortuguero Marine' },
];

// Carbon impact color: low=green, mid=yellow, high=red
function carbonColor(impact: number): [number,number,number,number] {
  if (impact < 0.35) return [16,185,129,  Math.round(impact * 200 + 30)];
  if (impact < 0.65) return [234,179,8,   Math.round(impact * 180 + 40)];
  return                    [239,68,68,   Math.round(impact * 160 + 50)];
}

function carbonLineColor(impact: number): [number,number,number,number] {
  const c = carbonColor(impact);
  return [c[0],c[1],c[2], Math.round(impact * 120 + 40)];
}

export const buildSustainabilityLayers: LayerBuilder = () => {
  const lys = [];

  // ── Road network (muted green — human infrastructure vs. nature) ───────
  // Placed first so ecology layers render on top
  lys.push(...roadNetworkLayers('sus', [80, 120, 90], 10, 45));

  // Marine protected areas (light blue fills)
  lys.push(new ScatterplotLayer({
    id: 'sus-marine', data: MARINE_ZONES,
    getPosition: (d: typeof MARINE_ZONES[0]) => d.coordinates,
    getRadius: (d: typeof MARINE_ZONES[0]) => d.r,
    getFillColor: [14,165,233,20],
    getLineColor: [14,165,233,110],
    stroked: true, lineWidthMinPixels: 1, radiusUnits: 'meters',
  }));

  // Wildlife corridors (glow + core)
  lys.push(
    new PolygonLayer({
      id: 'sus-corridor-poly',
      data: WILDLIFE_CORRIDORS.map(c => ({
        ...c,
        // Buffer the path into a rough polygon for fill
        polygon: c.path,
      })),
      getPolygon: (d: typeof WILDLIFE_CORRIDORS[0]) => d.path as unknown as number[][],
      getFillColor: [16,185,129,12],
      getLineColor: [16,185,129,180],
      lineWidthMinPixels: 3,
      stroked: true, filled: true,
    })
  );

  // Carbon impact hex grid — the visual centerpiece
  lys.push(new PolygonLayer({
    id: 'sus-carbon-hex', data: CARBON_HEX_GRID,
    getPolygon: (d: typeof CARBON_HEX_GRID[0]) => d.polygon as unknown as number[][],
    getFillColor: (d: typeof CARBON_HEX_GRID[0]) => carbonColor(d.impact),
    getLineColor: (d: typeof CARBON_HEX_GRID[0]) => carbonLineColor(d.impact),
    lineWidthMinPixels: 0.4,
    stroked: true,
    filled: true,
  }));

  // National park fills (dominant green polygons)
  lys.push(
    new PolygonLayer({
      id: 'sus-park-fill', data: NATIONAL_PARKS,
      getPolygon: (d: typeof NATIONAL_PARKS[0]) => d.polygon as unknown as number[][],
      getFillColor: [16,185,129,32],
      getLineColor: [16,185,129,200],
      lineWidthMinPixels: 2,
      stroked: true, filled: true,
    }),
    new PolygonLayer({
      id: 'sus-park-inner', data: NATIONAL_PARKS,
      getPolygon: (d: typeof NATIONAL_PARKS[0]) => d.polygon as unknown as number[][],
      getFillColor: (d: typeof NATIONAL_PARKS[0]) => [16,185,129, Math.round((d.ecoScore - 80) * 2.5)] as [number,number,number,number],
      getLineColor: [0,0,0,0],
      filled: true, stroked: false,
    })
  );

  // Eco-tourism site nodes (glow + core)
  lys.push(
    new ScatterplotLayer({
      id: 'sus-eco-glow', data: ECO_SITES,
      getPosition: (d: typeof ECO_SITES[0]) => d.coordinates,
      getRadius: (d: typeof ECO_SITES[0]) => d.score * 110,
      getFillColor: [16,185,129,18],
      getLineColor: [16,185,129,90],
      stroked: true, lineWidthMinPixels: 1, radiusUnits: 'meters',
    }),
    new ScatterplotLayer({
      id: 'sus-eco-core', data: ECO_SITES,
      getPosition: (d: typeof ECO_SITES[0]) => d.coordinates,
      getRadius: 4500, getFillColor: [16,185,129,220],
      getLineColor: [100,240,180,255], stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
    })
  );

  // Park name labels
  lys.push(new TextLayer({
    id: 'sus-park-lbl', data: NATIONAL_PARKS,
    getPosition: (d: typeof NATIONAL_PARKS[0]) => {
      const poly = d.polygon;
      const cx = poly.reduce((s,p) => s+p[0], 0)/poly.length;
      const cy = poly.reduce((s,p) => s+p[1], 0)/poly.length;
      return [cx, cy, 0] as [number,number,number];
    },
    getText: (d: typeof NATIONAL_PARKS[0]) => d.name,
    getSize: 11, getColor: [100,240,180,200],
    fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getPixelOffset: [0,0], getTextAnchor: 'middle' as const, getAlignmentBaseline: 'center' as const,
    background: true,
    getBackgroundColor: [0,0,0,80],
    backgroundPadding: [3,2,3,2],
    characterSet: 'auto',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // Eco score labels on sites
  lys.push(new TextLayer({
    id: 'sus-eco-lbl', data: ECO_SITES,
    getPosition: (d: typeof ECO_SITES[0]) => [...d.coordinates, 0] as [number,number,number],
    getText: (d: typeof ECO_SITES[0]) => `${d.score}`,
    getSize: 10, getColor: [100,240,180,220],
    getPixelOffset: [0,-22], fontWeight: 800, fontFamily: 'Inter, sans-serif',
  }));

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
