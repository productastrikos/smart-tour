import { ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import type { PageMapConfig, LayerBuilder } from './types';
import { roadNetworkLayers } from './sharedLayers';
import cctvData from '../../data/cctv.json';

export const CCTV_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 7.5, pitch: 12, bearing: 0 },
  accent: '#8B5CF6',
  title: 'CCTV Operations Center',
  subtitle: 'Live surveillance network — 25 cameras across Costa Rica',
  particles: 'none',
  cssOverlay: 'grid-heavy',
};

type Camera = typeof cctvData.cameras[0];

function statusColor(status: string, alpha = 220): [number,number,number,number] {
  if (status === 'online')  return [34,  197, 94,  alpha];
  if (status === 'warning') return [234, 179, 8,   alpha];
  return                           [239, 68,  68,  alpha];
}

function cameraEmoji(type: string): string {
  const map: Record<string, string> = {
    traffic: '🚗', tourism: '📷', airport: '✈', beach: '🏖', safety: '🛡',
  };
  return map[type] ?? '📷';
}

export const buildCCTVLayers: LayerBuilder = () => {
  const cameras = cctvData.cameras;
  const lys = [];

  // ── Road network (purple tint for surveillance context) ────────────────
  lys.push(...roadNetworkLayers('cctv', [80, 50, 120], 14, 55));

  // ── Camera coverage zones (large, very light rings) ───────────────────
  lys.push(new ScatterplotLayer({
    id: 'cctv-coverage', data: cameras,
    getPosition: (d: Camera) => [d.lng, d.lat],
    getRadius: 4500,
    getFillColor: (d: Camera) => {
      const c = statusColor(d.status, 0);
      return [c[0], c[1], c[2], 8] as [number,number,number,number];
    },
    getLineColor: (d: Camera) => {
      const c = statusColor(d.status, 30);
      return c;
    },
    stroked: true, lineWidthMinPixels: 0.8, radiusUnits: 'meters',
  }));

  // ── Camera markers (glow halo) ─────────────────────────────────────────
  lys.push(new ScatterplotLayer({
    id: 'cctv-halo', data: cameras,
    getPosition: (d: Camera) => [d.lng, d.lat],
    getRadius: 2800,
    getFillColor: (d: Camera) => {
      const c = statusColor(d.status, 25);
      return c;
    },
    getLineColor: [0,0,0,0],
    stroked: false, radiusUnits: 'meters',
  }));

  // ── Camera core dots ──────────────────────────────────────────────────
  lys.push(new ScatterplotLayer({
    id: 'cctv-core', data: cameras,
    getPosition: (d: Camera) => [d.lng, d.lat],
    getRadius: 1400,
    getFillColor: (d: Camera) => statusColor(d.status),
    getLineColor: [255, 255, 255, 200],
    stroked: true, lineWidthMinPixels: 1.5, radiusUnits: 'meters', pickable: true,
  }));

  // ── Camera type icons ─────────────────────────────────────────────────
  lys.push(new TextLayer({
    id: 'cctv-icon', data: cameras,
    getPosition: (d: Camera) => [d.lng, d.lat, 0] as [number,number,number],
    getText: (d: Camera) => cameraEmoji(d.type),
    getSize: 13,
    getColor: [255, 255, 255, 220],
    getPixelOffset: [0, 0],
    fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    getAlignmentBaseline: 'center' as const,
    characterSet: 'auto',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // ── Camera ID labels (for important/warning/offline cameras) ──────────
  const highlightCams = cameras.filter(c => c.status !== 'online' || c.peopleCount > 1000);
  lys.push(new TextLayer({
    id: 'cctv-lbl', data: highlightCams,
    getPosition: (d: Camera) => [d.lng, d.lat, 0] as [number,number,number],
    getText: (d: Camera) => `${d.id}\n${d.peopleCount.toLocaleString()} people`,
    getSize: 10,
    getColor: (d: Camera) => statusColor(d.status, 230),
    getPixelOffset: [0, -32],
    fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const,
    background: true,
    getBackgroundColor: [0, 0, 0, 150],
    backgroundPadding: [3, 2, 3, 2],
    characterSet: 'auto',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  // ── High-crowd alert circles (pulsing implied by layer presence) ───────
  const hotCams = cameras.filter(c => c.peopleCount > 1500);
  lys.push(new ScatterplotLayer({
    id: 'cctv-hot', data: hotCams,
    getPosition: (d: Camera) => [d.lng, d.lat],
    getRadius: 5500,
    getFillColor: [239, 68, 68, 0],
    getLineColor: [239, 68, 68, 80],
    stroked: true, lineWidthMinPixels: 2, radiusUnits: 'meters',
  }));

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
