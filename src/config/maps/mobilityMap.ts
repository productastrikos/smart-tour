import { ScatterplotLayer, ArcLayer, PathLayer, TextLayer } from '@deck.gl/layers';
import type { PageMapConfig, LayerBuilder, MobilityParticle } from './types';
import { AIRPORTS, ROAD_SEGMENTS, FERRY_ROUTES, CITY_NODES } from './sharedData';
import eventsData from '../../data/events.json';
import parkingData from '../../data/parking.json';

export const MOBILITY_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 7.8, pitch: 28, bearing: 0 },
  accent: '#3B82F6',
  title: 'Transportation Operations Center',
  subtitle: 'Real-time road network · Transit · Events · Parking',
  particles: 'mobility',
  cssOverlay: 'scanline',
};

// ── Congestion color ──────────────────────────────────────────────────────────
function congestionColor(c: number, alpha = 200): [number,number,number,number] {
  if (c < 0.40) return [34,  197, 94,  alpha]; // free flow
  if (c < 0.60) return [234, 179, 8,   alpha]; // moderate
  if (c < 0.80) return [249, 115, 22,  alpha]; // heavy
  return               [239, 68,  68,  alpha]; // severe
}

// ── Corridor delay → arc color ────────────────────────────────────────────────
function corridorColor(delay: number, alpha = 200): [number,number,number,number] {
  if (delay < 1.2) return [34,  197, 94,  alpha]; // on-time
  if (delay < 1.5) return [234, 179, 8,   alpha]; // slight delay
  if (delay < 2.0) return [249, 115, 22,  alpha]; // delayed
  return                  [239, 68,  68,  alpha]; // severely delayed
}

// ── 8 top demand corridors (replacing 50-arc spaghetti) ──────────────────────
// delay = travel-time multiplier (1.0 = on-time, 2.0 = double normal time)
const TOP_CORRIDORS = [
  { from: [-84.21,9.99]  as [number,number], to: [-84.70,10.46] as [number,number], label: 'SJO → Arenal',      passengers: 840, delay: 1.2 },
  { from: [-84.21,9.99]  as [number,number], to: [-84.14,9.39]  as [number,number], label: 'SJO → M.Antonio',   passengers: 620, delay: 1.5 },
  { from: [-85.54,10.59] as [number,number], to: [-85.84,10.30] as [number,number], label: 'LIR → Tamarindo',   passengers: 480, delay: 1.7 },
  { from: [-84.21,9.99]  as [number,number], to: [-84.63,9.62]  as [number,number], label: 'SJO → Jacó',        passengers: 520, delay: 2.8 },
  { from: [-84.21,9.99]  as [number,number], to: [-84.82,10.30] as [number,number], label: 'SJO → Monteverde',  passengers: 490, delay: 1.1 },
  { from: [-85.54,10.59] as [number,number], to: [-84.70,10.46] as [number,number], label: 'LIR → Arenal',      passengers: 360, delay: 1.2 },
  { from: [-84.21,9.99]  as [number,number], to: [-83.03,9.99]  as [number,number], label: 'SJO → Limón',       passengers: 290, delay: 1.4 },
  { from: [-84.21,9.99]  as [number,number], to: [-84.83,9.97]  as [number,number], label: 'SJO → Puntarenas',  passengers: 380, delay: 1.1 },
];

// ── Parking lot color by occupancy ────────────────────────────────────────────
type ParkingLot = typeof parkingData.lots[0];
function parkingColor(occ: number, alpha = 220): [number,number,number,number] {
  const pct = occ;
  if (pct < 0.70) return [34,  197, 94,  alpha];
  if (pct < 0.90) return [234, 179, 8,   alpha];
  return               [239, 68,  68,  alpha];
}

// ── Transport cameras (traffic-type CCTV on mobility page) ────────────────────
const TRANSPORT_CAMERAS = [
  { lat: 9.92, lng: -84.15, id: 'CAM-005', vehicles: 234, label: 'Hwy 27 Jctn' },
  { lat: 9.62, lng: -84.62, id: 'CAM-012', vehicles: 567, label: 'Jacó Route 27' },
  { lat: 10.22, lng: -83.78, id: 'CAM-021', vehicles: 389, label: 'Guápiles R32' },
  { lat: 10.15, lng: -85.60, id: 'CAM-015', vehicles: 189, label: 'LIR Road' },
  { lat: 9.44, lng: -84.16, id: 'CAM-MA', vehicles: 234, label: 'Quepos Access' },
];

// Active events contributing to traffic
type EventType = typeof eventsData.events[0];
const ACTIVE_EVENTS = eventsData.events.filter(e => e.status === 'active') as EventType[];

function impactAlpha(impact: string): number {
  return impact === 'high' ? 25 : impact === 'medium' ? 18 : 12;
}
function impactLineAlpha(impact: string): number {
  return impact === 'high' ? 90 : impact === 'medium' ? 65 : 45;
}
function impactRGB(impact: string): [number,number,number] {
  if (impact === 'high')   return [239,68,68];
  if (impact === 'medium') return [249,115,22];
  return [234,179,8];
}

function lerpPath(path: [number,number][], t: number): [number,number] {
  const totalSegs = path.length - 1;
  const seg = Math.min(Math.floor(t * totalSegs), totalSegs - 1);
  const localT = (t * totalSegs) - seg;
  const a = path[seg]; const b = path[seg+1];
  return [a[0]+(b[0]-a[0])*localT, a[1]+(b[1]-a[1])*localT];
}

type RoadParticlePt = { coordinates: [number,number]; color: [number,number,number,number]; sz: number };

export const buildMobilityLayers: LayerBuilder = ({ mobilityParticles, particleTick }) => {
  const lys = [];

  // ── LAYER 1: Event traffic impact zones (drawn first, as base context) ─────
  lys.push(
    // Outer traffic radius (very soft)
    new ScatterplotLayer({
      id: 'mob-evt-traffic', data: ACTIVE_EVENTS,
      getPosition: (d: EventType) => [d.lng, d.lat],
      getRadius: (d: EventType) => d.trafficRadius,
      getFillColor: (d: EventType) => { const rgb = impactRGB(d.impact); return [...rgb, impactAlpha(d.impact)] as [number,number,number,number]; },
      getLineColor: (d: EventType) => { const rgb = impactRGB(d.impact); return [...rgb, impactLineAlpha(d.impact)] as [number,number,number,number]; },
      stroked: true, lineWidthMinPixels: 1, radiusUnits: 'meters',
    }),
    // Inner crowd radius
    new ScatterplotLayer({
      id: 'mob-evt-crowd', data: ACTIVE_EVENTS,
      getPosition: (d: EventType) => [d.lng, d.lat],
      getRadius: (d: EventType) => d.crowdRadius,
      getFillColor: (d: EventType) => { const rgb = impactRGB(d.impact); return [...rgb, Math.round(impactAlpha(d.impact) * 1.8)] as [number,number,number,number]; },
      getLineColor: (d: EventType) => { const rgb = impactRGB(d.impact); return [...rgb, 160] as [number,number,number,number]; },
      stroked: true, lineWidthMinPixels: 2, radiusUnits: 'meters',
    })
  );

  // Event labels
  lys.push(new TextLayer({
    id: 'mob-evt-lbl', data: ACTIVE_EVENTS,
    getPosition: (d: EventType) => [d.lng, d.lat, 0] as [number,number,number],
    getText: (d: EventType) => `${d.name.split(' ').slice(0,2).join(' ')}\n${d.expectedVisitors.toLocaleString()} visitors`,
    getSize: 11, getColor: (d: EventType) => { const rgb = impactRGB(d.impact); return [...rgb, 240] as [number,number,number,number]; },
    getPixelOffset: [0, -52], fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    background: true, getBackgroundColor: [0,0,0,160], backgroundPadding: [4,2,4,2],
    characterSet: 'auto',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // ── LAYER 2: 30-road congestion network (primary layer) ───────────────────
  lys.push(
    new PathLayer({
      id: 'mob-road-glow', data: ROAD_SEGMENTS,
      getPath: (d: typeof ROAD_SEGMENTS[0]) => d.path,
      getColor: (d: typeof ROAD_SEGMENTS[0]) => congestionColor(d.congestion, 22),
      getWidth: 14, widthUnits: 'pixels',
    }),
    new PathLayer({
      id: 'mob-road-mid', data: ROAD_SEGMENTS,
      getPath: (d: typeof ROAD_SEGMENTS[0]) => d.path,
      getColor: (d: typeof ROAD_SEGMENTS[0]) => congestionColor(d.congestion, 115),
      getWidth: 3.5, widthUnits: 'pixels',
    }),
    new PathLayer({
      id: 'mob-road-core', data: ROAD_SEGMENTS,
      getPath: (d: typeof ROAD_SEGMENTS[0]) => d.path,
      getColor: (d: typeof ROAD_SEGMENTS[0]) => congestionColor(d.congestion, 215),
      getWidth: 1.2, widthUnits: 'pixels',
    })
  );

  // Congestion % labels on heavy/severe roads
  lys.push(new TextLayer({
    id: 'mob-road-lbl', data: ROAD_SEGMENTS.filter(d => d.congestion >= 0.65),
    getPosition: (d: typeof ROAD_SEGMENTS[0]) => {
      const mid = Math.floor(d.path.length / 2);
      return [...d.path[mid], 0] as [number,number,number];
    },
    getText: (d: typeof ROAD_SEGMENTS[0]) => `${Math.round(d.congestion * 100)}%`,
    getSize: 10,
    getColor: (d: typeof ROAD_SEGMENTS[0]) => congestionColor(d.congestion, 220),
    getPixelOffset: [0, 12], fontWeight: 700, fontFamily: 'Inter, sans-serif',
  }));

  // Road traffic particles
  const pData: RoadParticlePt[] = mobilityParticles.map((p: MobilityParticle) => {
    const seg = ROAD_SEGMENTS[p.si % ROAD_SEGMENTS.length];
    const pos = lerpPath(seg.path, p.t);
    const c = congestionColor(seg.congestion, Math.round(Math.sin(p.t * Math.PI) * 180 + 75));
    return { coordinates: pos, color: c, sz: 2.2 };
  });
  lys.push(new ScatterplotLayer({
    id: 'mob-road-particles', data: pData,
    getPosition: (d: RoadParticlePt) => d.coordinates,
    getRadius: (d: RoadParticlePt) => d.sz,
    getFillColor: (d: RoadParticlePt) => d.color,
    radiusMinPixels: 2, radiusMaxPixels: 4,
    updateTriggers: { all: [particleTick] },
  }));

  // ── LAYER 3: Ferry routes ─────────────────────────────────────────────────
  lys.push(
    new PathLayer({
      id: 'mob-ferry-glow', data: FERRY_ROUTES,
      getPath: (d: typeof FERRY_ROUTES[0]) => [d.from, d.to],
      getColor: [6,182,212,28], getWidth: 6, widthUnits: 'pixels',
    }),
    new PathLayer({
      id: 'mob-ferry-core', data: FERRY_ROUTES,
      getPath: (d: typeof FERRY_ROUTES[0]) => [d.from, d.to],
      getColor: [6,182,212,180], getWidth: 2.5, widthUnits: 'pixels',
    })
  );

  // ── LAYER 4: 8 top demand corridors ──────────────────────────────────────
  lys.push(
    new ArcLayer({
      id: 'mob-corridor-glow', data: TOP_CORRIDORS,
      getSourcePosition: (d: typeof TOP_CORRIDORS[0]) => d.from,
      getTargetPosition: (d: typeof TOP_CORRIDORS[0]) => d.to,
      getSourceColor: (d: typeof TOP_CORRIDORS[0]) => corridorColor(d.delay, 35),
      getTargetColor: (d: typeof TOP_CORRIDORS[0]) => corridorColor(d.delay, 10),
      getWidth: (d: typeof TOP_CORRIDORS[0]) => Math.sqrt(d.passengers) / 3.5,
      widthMinPixels: 6, widthMaxPixels: 18,
    }),
    new ArcLayer({
      id: 'mob-corridor-core', data: TOP_CORRIDORS,
      getSourcePosition: (d: typeof TOP_CORRIDORS[0]) => d.from,
      getTargetPosition: (d: typeof TOP_CORRIDORS[0]) => d.to,
      getSourceColor: (d: typeof TOP_CORRIDORS[0]) => corridorColor(d.delay, 220),
      getTargetColor: (d: typeof TOP_CORRIDORS[0]) => corridorColor(d.delay, 55),
      getWidth: (d: typeof TOP_CORRIDORS[0]) => Math.sqrt(d.passengers) / 8,
      widthMinPixels: 1.5, widthMaxPixels: 5,
    })
  );

  // Corridor labels at midpoint
  lys.push(new TextLayer({
    id: 'mob-corridor-lbl', data: TOP_CORRIDORS.filter(c => c.delay >= 1.5),
    getPosition: (d: typeof TOP_CORRIDORS[0]) => {
      const mid = [(d.from[0]+d.to[0])/2, (d.from[1]+d.to[1])/2, 0] as [number,number,number];
      return mid;
    },
    getText: (d: typeof TOP_CORRIDORS[0]) => `${d.label}\n×${d.delay.toFixed(1)} delay`,
    getSize: 10,
    getColor: (d: typeof TOP_CORRIDORS[0]) => corridorColor(d.delay, 230),
    fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    background: true, getBackgroundColor: [0,0,0,150], backgroundPadding: [3,2,3,2],
    characterSet: 'auto',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // ── LAYER 5: Parking lot markers ──────────────────────────────────────────
  const parkingLots = parkingData.lots as ParkingLot[];
  lys.push(
    new ScatterplotLayer({
      id: 'mob-park-glow', data: parkingLots,
      getPosition: (d: ParkingLot) => [d.lng, d.lat],
      getRadius: 3500,
      getFillColor: (d: ParkingLot) => { const occ = d.occupied / d.capacity; return parkingColor(occ, 20); },
      getLineColor: (d: ParkingLot) => { const occ = d.occupied / d.capacity; return parkingColor(occ, 80); },
      stroked: true, lineWidthMinPixels: 1.2, radiusUnits: 'meters',
    }),
    new ScatterplotLayer({
      id: 'mob-park-core', data: parkingLots,
      getPosition: (d: ParkingLot) => [d.lng, d.lat],
      getRadius: 1400,
      getFillColor: (d: ParkingLot) => { const occ = d.occupied / d.capacity; return parkingColor(occ, 220); },
      stroked: false, radiusUnits: 'meters',
    })
  );
  lys.push(new TextLayer({
    id: 'mob-park-lbl', data: parkingLots.filter(p => p.occupied / p.capacity > 0.80),
    getPosition: (d: ParkingLot) => [d.lng, d.lat, 0] as [number,number,number],
    getText: (d: ParkingLot) => `🅿 ${d.shortName}\n${Math.round(d.occupied/d.capacity*100)}%`,
    getSize: 10,
    getColor: (d: ParkingLot) => { const occ = d.occupied / d.capacity; return parkingColor(occ, 230); },
    getPixelOffset: [0, -28], fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    background: true, getBackgroundColor: [0,0,0,150], backgroundPadding: [3,2,3,2],
    characterSet: 'auto',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // ── LAYER 6: Airport operational hubs ────────────────────────────────────
  lys.push(
    new ScatterplotLayer({
      id: 'mob-apt-halo', data: AIRPORTS,
      getPosition: (d: typeof AIRPORTS[0]) => d.coordinates,
      getRadius: 16000, getFillColor: [139,92,246,15],
      getLineColor: [180,130,255,60], stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
    }),
    new ScatterplotLayer({
      id: 'mob-apt-core', data: AIRPORTS,
      getPosition: (d: typeof AIRPORTS[0]) => d.coordinates,
      getRadius: 5500, getFillColor: [139,92,246,220],
      getLineColor: [220,180,255,255], stroked: true, lineWidthMinPixels: 2, radiusUnits: 'meters',
    }),
    new TextLayer({
      id: 'mob-apt-lbl', data: AIRPORTS,
      getPosition: (d: typeof AIRPORTS[0]) => [...d.coordinates, 0] as [number,number,number],
      getText: (d: typeof AIRPORTS[0]) => `✈ ${d.code}\n${d.flights} flights`,
      getSize: 12, getColor: [200,160,255,230],
      getPixelOffset: [0,-36], fontWeight: 800, fontFamily: 'Inter, sans-serif',
      getTextAnchor: 'middle' as const,
    })
  );

  // ── LAYER 7: Transport cameras (traffic type) ─────────────────────────────
  lys.push(
    new ScatterplotLayer({
      id: 'mob-cam-core', data: TRANSPORT_CAMERAS,
      getPosition: (d: typeof TRANSPORT_CAMERAS[0]) => [d.lng, d.lat],
      getRadius: 1200, getFillColor: [6,182,212,200],
      getLineColor: [100,230,255,255], stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
    }),
    new TextLayer({
      id: 'mob-cam-lbl', data: TRANSPORT_CAMERAS.filter(c => c.vehicles > 300),
      getPosition: (d: typeof TRANSPORT_CAMERAS[0]) => [d.lng, d.lat, 0] as [number,number,number],
      getText: (d: typeof TRANSPORT_CAMERAS[0]) => `📹 ${d.vehicles}v/h`,
      getSize: 9, getColor: [100,230,255,200],
      getPixelOffset: [0, -20], fontWeight: 600, fontFamily: 'Inter, sans-serif',
      getTextAnchor: 'middle' as const,
    })
  );

  // City node labels
  lys.push(new TextLayer({
    id: 'mob-city-lbl', data: CITY_NODES,
    getPosition: (d: typeof CITY_NODES[0]) => [...d.coordinates, 0] as [number,number,number],
    getText: (d: typeof CITY_NODES[0]) => d.name,
    getSize: 11, getColor: [180,220,255,140],
    getPixelOffset: [0,-18], fontWeight: 600, fontFamily: 'Inter, sans-serif',
  }));

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
