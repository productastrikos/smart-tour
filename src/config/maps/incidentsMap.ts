import { ScatterplotLayer, PolygonLayer, PathLayer, TextLayer } from '@deck.gl/layers';
import type { PageMapConfig, LayerBuilder } from './types';
import { FLOOD_ZONES, ROAD_CLOSURES } from './sharedData';
import { roadNetworkLayers } from './sharedLayers';

export const INCIDENTS_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 8, pitch: 18, bearing: 0 },
  accent: '#EF4444',
  title: 'Risk & Emergency Monitor',
  subtitle: 'Active incidents, flood zones & safety alerts',
  particles: 'none',
  cssOverlay: 'none',
};

// Emergency service locations
const EMERGENCY_SERVICES = [
  { coordinates: [-84.08, 9.93]  as [number,number], type: 'hospital', name: 'Hospital Calderón', color: [239,68,68]   as [number,number,number] },
  { coordinates: [-84.12, 9.95]  as [number,number], type: 'police',   name: 'National Police HQ', color: [59,130,246]  as [number,number,number] },
  { coordinates: [-84.70, 10.46] as [number,number], type: 'rescue',   name: 'Arenal Rescue',      color: [245,158,11]  as [number,number,number] },
  { coordinates: [-84.14, 9.39]  as [number,number], type: 'medical',  name: 'Manuel Antonio Med', color: [239,68,68]   as [number,number,number] },
  { coordinates: [-85.43, 10.00] as [number,number], type: 'police',   name: 'Guanacaste Police',  color: [59,130,246]  as [number,number,number] },
  { coordinates: [-83.03, 9.99]  as [number,number], type: 'rescue',   name: 'Limón Rescue',       color: [245,158,11]  as [number,number,number] },
];

function alertRGBA(sev: string, alpha = 220): [number,number,number,number] {
  const map: Record<string,[number,number,number]> = {
    critical: [239,68,68], high: [249,115,22],
    medium:   [234,179,8], low:  [34,197,94],
  };
  const c = map[sev] ?? [107,114,128];
  return [...c, alpha] as [number,number,number,number];
}

export const buildIncidentsLayers: LayerBuilder = ({ alerts, particleTick }) => {
  const lys = [];

  // ── Road network (red tint — emergency operations context) ────────────
  lys.push(...roadNetworkLayers('inc', [150, 60, 60], 14, 65));

  // Flood zone fills
  lys.push(
    new PolygonLayer({
      id: 'inc-flood-glow', data: FLOOD_ZONES,
      getPolygon: (d: typeof FLOOD_ZONES[0]) => d.polygon as unknown as number[][],
      getFillColor: (d: typeof FLOOD_ZONES[0]) => [59,130,246, Math.round(d.risk * 38)] as [number,number,number,number],
      getLineColor: [59,130,246,0],
      filled: true, stroked: false,
    }),
    new PolygonLayer({
      id: 'inc-flood-core', data: FLOOD_ZONES,
      getPolygon: (d: typeof FLOOD_ZONES[0]) => d.polygon as unknown as number[][],
      getFillColor: [0,0,0,0],
      getLineColor: (d: typeof FLOOD_ZONES[0]) => [59,130,246, Math.round(d.risk * 170)] as [number,number,number,number],
      lineWidthMinPixels: 1.5,
      stroked: true, filled: false,
    })
  );

  // Flood risk labels
  lys.push(new TextLayer({
    id: 'inc-flood-lbl', data: FLOOD_ZONES,
    getPosition: (d: typeof FLOOD_ZONES[0]) => {
      const poly = d.polygon;
      const cx = poly.reduce((s,p) => s+p[0], 0)/poly.length;
      const cy = poly.reduce((s,p) => s+p[1], 0)/poly.length;
      return [cx, cy, 0] as [number,number,number];
    },
    getText: (d: typeof FLOOD_ZONES[0]) => `⚠ ${d.name}\n${Math.round(d.risk*100)}% Risk`,
    getSize: 10, getColor: [100,160,255,200],
    fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const, getAlignmentBaseline: 'center' as const,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // Road closures (bright red)
  lys.push(
    new PathLayer({
      id: 'inc-close-glow', data: ROAD_CLOSURES,
      getPath: (d: typeof ROAD_CLOSURES[0]) => d.path,
      getColor: [239,68,68,35], getWidth: 20, widthUnits: 'pixels',
    }),
    new PathLayer({
      id: 'inc-close-core', data: ROAD_CLOSURES,
      getPath: (d: typeof ROAD_CLOSURES[0]) => d.path,
      getColor: [239,68,68,240], getWidth: 4, widthUnits: 'pixels',
    }),
    new TextLayer({
      id: 'inc-close-lbl', data: ROAD_CLOSURES,
      getPosition: (d: typeof ROAD_CLOSURES[0]) => {
        const mid = Math.floor(d.path.length / 2);
        return [...d.path[mid], 0] as [number,number,number];
      },
      getText: (d: typeof ROAD_CLOSURES[0]) => `CLOSED\n${d.reason}`,
      getSize: 11, getColor: [255,100,100,230],
      getPixelOffset: [0,-20], fontWeight: 700, fontFamily: 'Inter, sans-serif',
      getTextAnchor: 'middle' as const,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)
  );

  // Alert markers with ANIMATED PULSING RINGS
  if (alerts) {
    const active = alerts.filter(a => a.status !== 'resolved');

    // Pulse phase driven by particleTick — three rings at different phase offsets
    const pulseT = (particleTick * 0.04) % 1;           // 0→1 cycling
    const pulse1 = pulseT;
    const pulse2 = (pulseT + 0.33) % 1;
    const pulse3 = (pulseT + 0.66) % 1;

    // Ring helper: radius grows outward, alpha fades as it expands
    const makeRingData = (phase: number) =>
      active.map(a => ({
        ...a,
        r: (a.severity === 'critical' ? 18000 : a.severity === 'high' ? 13000 : 9000) * (0.4 + phase * 0.6),
        alpha: Math.round((1 - phase) * 130),
      }));

    const ringAlpha = (phase: number) => Math.max(0, Math.round((1 - phase) * 130));

    [pulse1, pulse2, pulse3].forEach((phase, idx) => {
      const ringData = makeRingData(phase);
      lys.push(new ScatterplotLayer({
        id: `inc-pulse-ring-${idx}`, data: ringData,
        getPosition: (d: typeof ringData[0]) => [d.lng, d.lat],
        getRadius: (d: typeof ringData[0]) => d.r,
        getFillColor: [0,0,0,0],
        getLineColor: (d: typeof ringData[0]) => {
          const base = alertRGBA(d.severity, ringAlpha(phase));
          return base;
        },
        stroked: true, filled: false,
        lineWidthMinPixels: 1.5, radiusUnits: 'meters',
        updateTriggers: { getRadius: [particleTick], getLineColor: [particleTick] },
      }));
    });

    // Static zone fill (very light background)
    lys.push(new ScatterplotLayer({
      id: 'inc-alert-zone', data: active,
      getPosition: (d: typeof active[0]) => [d.lng, d.lat],
      getRadius: (d: typeof active[0]) => d.severity === 'critical' ? 15000 : d.severity === 'high' ? 10000 : 7000,
      getFillColor: (d: typeof active[0]) => { const c=alertRGBA(d.severity,18); return c; },
      getLineColor: [0,0,0,0],
      stroked: false, radiusUnits: 'meters',
    }));

    // Core solid marker
    lys.push(new ScatterplotLayer({
      id: 'inc-alert-core', data: active,
      getPosition: (d: typeof active[0]) => [d.lng, d.lat],
      getRadius: 5000,
      getFillColor: (d: typeof active[0]) => alertRGBA(d.severity),
      getLineColor: [255,255,255,180],
      stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters', pickable: true,
    }));

    // Alert labels
    lys.push(new TextLayer({
      id: 'inc-alert-lbl', data: active,
      getPosition: (d: typeof active[0]) => [d.lng, d.lat, 0] as [number,number,number],
      getText: (d: typeof active[0]) => d.title.split(' ').slice(0,3).join(' '),
      getSize: 10,
      getColor: (d: typeof active[0]) => alertRGBA(d.severity, 230),
      getPixelOffset: [0,-28], fontWeight: 700, fontFamily: 'Inter, sans-serif',
    }));
  }

  // Emergency response coverage areas
  lys.push(
    new ScatterplotLayer({
      id: 'inc-response-radius', data: EMERGENCY_SERVICES,
      getPosition: (d: typeof EMERGENCY_SERVICES[0]) => d.coordinates,
      getRadius: 25000,
      getFillColor: (d: typeof EMERGENCY_SERVICES[0]) => [...d.color, 6] as [number,number,number,number],
      getLineColor: (d: typeof EMERGENCY_SERVICES[0]) => [...d.color, 45] as [number,number,number,number],
      stroked: true, lineWidthMinPixels: 0.8, radiusUnits: 'meters',
    }),
    new ScatterplotLayer({
      id: 'inc-emrg', data: EMERGENCY_SERVICES,
      getPosition: (d: typeof EMERGENCY_SERVICES[0]) => d.coordinates,
      getRadius: 4000,
      getFillColor: (d: typeof EMERGENCY_SERVICES[0]) => [...d.color, 200] as [number,number,number,number],
      getLineColor: (d: typeof EMERGENCY_SERVICES[0]) => [...d.color, 255] as [number,number,number,number],
      stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
    })
  );

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
