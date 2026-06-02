import { ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import type { PageMapConfig, LayerBuilder } from './types';
import { roadNetworkLayers } from './sharedLayers';
import eventsData from '../../data/events.json';
import crowdData from '../../data/crowdSensors.json';

export const EVENTS_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 7.8, pitch: 35, bearing: -5 },
  accent: '#F97316',
  title: 'Events & Crowd Control',
  subtitle: 'Live event impact, crowd density & transport demand',
  particles: 'tourism',
  cssOverlay: 'grid',
};

type EventType = typeof eventsData.events[0];
type SensorType = typeof crowdData.sensors[0];

function impactColor(impact: string, alpha = 200): [number,number,number,number] {
  if (impact === 'high')   return [239, 68,  68,  alpha];
  if (impact === 'medium') return [249, 115, 22,  alpha];
  return                          [234, 179, 8,   alpha];
}

function statusBadge(status: string): string {
  if (status === 'active')   return '🔴';
  if (status === 'upcoming') return '🟡';
  return '⚫';
}

function eventEmoji(type: string): string {
  const map: Record<string, string> = {
    festival: '🎵', concert: '🎵', sports: '🏄', cruise: '🚢',
    conference: '💼', parade: '🎉', marathon: '🏃', holiday: '🌺',
  };
  return map[type] ?? '📍';
}

const ACTIVE_EVENTS    = eventsData.events.filter(e => e.status === 'active');
const UPCOMING_EVENTS  = eventsData.events.filter(e => e.status === 'upcoming');
const ALL_EVENTS       = eventsData.events.filter(e => e.status !== 'ended');

export const buildEventsLayers: LayerBuilder = ({ particleTick }) => {
  const lys = [];

  // ── Base road network (orange tint for event context) ─────────────────
  lys.push(...roadNetworkLayers('evt', [120, 80, 20], 15, 60));

  // ── Weather impact zones (soft blue rings) ────────────────────────────
  const weatherZones = [
    { lat: 9.99, lng: -83.03, r: 80000, color: [59, 130, 246] as [number,number,number] },
    { lat: 9.25, lng: -83.90, r: 120000, color: [59, 130, 246] as [number,number,number] },
  ];
  lys.push(new ScatterplotLayer({
    id: 'evt-weather-zone', data: weatherZones,
    getPosition: (d: typeof weatherZones[0]) => [d.lng, d.lat],
    getRadius: (d: typeof weatherZones[0]) => d.r,
    getFillColor: (d: typeof weatherZones[0]) => [...d.color, 8] as [number,number,number,number],
    getLineColor: (d: typeof weatherZones[0]) => [...d.color, 40] as [number,number,number,number],
    stroked: true, lineWidthMinPixels: 1, radiusUnits: 'meters',
  }));

  // ── Crowd density heatmap from live sensors ───────────────────────────
  const heatData = crowdData.sensors.map((s: SensorType) => ({
    coordinates: [s.lng, s.lat] as [number,number],
    weight: s.count / s.capacity,
  }));
  lys.push(new HeatmapLayer({
    id: 'evt-crowd-heat', data: heatData,
    getPosition: (d: typeof heatData[0]) => d.coordinates,
    getWeight: (d: typeof heatData[0]) => d.weight,
    colorRange: [
      [5,   20,  60,  20],
      [0,   100, 200, 80],
      [234, 179, 8,   160],
      [249, 115, 22,  210],
      [239, 68,  68,  255],
    ] as [number,number,number,number][],
    intensity: 2.2, threshold: 0.04, radiusPixels: 70,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // ── Traffic impact zones (large, very transparent) ────────────────────
  lys.push(new ScatterplotLayer({
    id: 'evt-traffic-zone', data: ALL_EVENTS,
    getPosition: (d: EventType) => [d.lng, d.lat],
    getRadius: (d: EventType) => d.trafficRadius,
    getFillColor: (d: EventType) => {
      const c = impactColor(d.impact, 0);
      return [c[0], c[1], c[2], d.status === 'active' ? 10 : 6] as [number,number,number,number];
    },
    getLineColor: (d: EventType) => {
      const c = impactColor(d.impact, d.status === 'active' ? 55 : 30);
      return c;
    },
    stroked: true, lineWidthMinPixels: 1, radiusUnits: 'meters',
  }));

  // ── Event crowd/influence zones — pulsing for ACTIVE events ──────────
  const pulseScale = 0.85 + Math.sin(particleTick * 0.08) * 0.15; // 0.70–1.00
  lys.push(
    new ScatterplotLayer({
      id: 'evt-crowd-zone-active', data: ACTIVE_EVENTS,
      getPosition: (d: EventType) => [d.lng, d.lat],
      getRadius: (d: EventType) => d.crowdRadius * pulseScale,
      getFillColor: (d: EventType) => {
        const c = impactColor(d.impact, 35);
        return c;
      },
      getLineColor: (d: EventType) => impactColor(d.impact, 130),
      stroked: true, lineWidthMinPixels: 2, radiusUnits: 'meters',
      updateTriggers: { getRadius: [particleTick] },
    }),
    new ScatterplotLayer({
      id: 'evt-crowd-zone-upcoming', data: UPCOMING_EVENTS,
      getPosition: (d: EventType) => [d.lng, d.lat],
      getRadius: (d: EventType) => d.crowdRadius,
      getFillColor: (d: EventType) => {
        const c = impactColor(d.impact, 15);
        return c;
      },
      getLineColor: (d: EventType) => impactColor(d.impact, 60),
      stroked: true, lineWidthMinPixels: 1.2, radiusUnits: 'meters', filled: true,
    })
  );

  // ── Event core markers ────────────────────────────────────────────────
  lys.push(
    new ScatterplotLayer({
      id: 'evt-core-glow', data: ALL_EVENTS,
      getPosition: (d: EventType) => [d.lng, d.lat],
      getRadius: 5500,
      getFillColor: (d: EventType) => {
        const c = impactColor(d.impact, d.status === 'active' ? 200 : 120);
        return c;
      },
      getLineColor: [255,255,255,180],
      stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters',
    })
  );

  // ── Event emoji icons ─────────────────────────────────────────────────
  lys.push(new TextLayer({
    id: 'evt-emoji', data: ALL_EVENTS,
    getPosition: (d: EventType) => [d.lng, d.lat, 0] as [number,number,number],
    getText: (d: EventType) => eventEmoji(d.type),
    getSize: 18,
    getColor: [255, 255, 255, 240],
    getPixelOffset: [0, 0],
    fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    getAlignmentBaseline: 'center' as const,
    characterSet: 'auto',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // ── Event labels ──────────────────────────────────────────────────────
  lys.push(new TextLayer({
    id: 'evt-labels', data: ALL_EVENTS,
    getPosition: (d: EventType) => [d.lng, d.lat, 0] as [number,number,number],
    getText: (d: EventType) => `${statusBadge(d.status)} ${d.name}\n${d.startTime}–${d.endTime} · ${(d.expectedVisitors/1000).toFixed(1)}k`,
    getSize: 11,
    getColor: (d: EventType) => {
      const c = impactColor(d.impact, d.status === 'active' ? 255 : 200);
      return c;
    },
    getPixelOffset: [0, -38],
    fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    background: true,
    getBackgroundColor: [0, 0, 0, 140],
    backgroundPadding: [4, 2, 4, 2],
    characterSet: 'auto',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
