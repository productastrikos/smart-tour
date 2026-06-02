import { ScatterplotLayer, PolygonLayer, TextLayer } from '@deck.gl/layers';
import type { PageMapConfig, LayerBuilder } from './types';
import { PROVINCES } from './sharedData';
import { roadNetworkLayers } from './sharedLayers';

export const ANALYTICS_CONFIG: PageMapConfig = {
  basemap: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  initialView: { longitude: -84.2, latitude: 9.85, zoom: 7.5, pitch: 8, bearing: 0 },
  accent: '#8B5CF6',
  title: 'Regional Performance Analytics',
  subtitle: 'Province-level revenue, visitors & occupancy analysis',
  particles: 'none',
  cssOverlay: 'none',
};

type Metric = 'revenue' | 'visitors' | 'occupancy' | 'ecoScore' | 'growth';

const METRIC_MAX: Record<Metric, number> = {
  revenue: 1820000, visitors: 6200, occupancy: 82, ecoScore: 98, growth: 14.5,
};

// Choropleth gradient: low = light amber, mid = blue, high = deep green
function choroColor(value: number, metric: Metric): [number,number,number,number] {
  const t = Math.min(value / METRIC_MAX[metric], 1);
  if (metric === 'ecoScore') {
    return [Math.round(16), Math.round(185 * t + 50), Math.round(129 * t + 40), Math.round(40 + t * 120)] as [number,number,number,number];
  }
  if (metric === 'growth') {
    return [Math.round(6 + t*50), Math.round(120 + t*62), Math.round(180 + t*74), Math.round(40 + t*120)] as [number,number,number,number];
  }
  if (t < 0.5) {
    const s = t * 2;
    return [Math.round(245-s*186), Math.round(158-s*28), Math.round(11+s*235), Math.round(45+s*80)] as [number,number,number,number];
  } else {
    const s = (t - 0.5) * 2;
    return [Math.round(59-s*43), Math.round(130+s*55), Math.round(246-s*117), Math.round(125+s*60)] as [number,number,number,number];
  }
}

function choroLineColor(value: number, metric: Metric): [number,number,number,number] {
  const c = choroColor(value, metric);
  return [c[0],c[1],c[2],180] as [number,number,number,number];
}

export const buildAnalyticsLayers: LayerBuilder = ({ metric = 'revenue' }) => {
  const m = metric as Metric;
  const lys = [];

  // ── Road network (neutral dark — structural reference under choropleth) ─
  lys.push(...roadNetworkLayers('ana', [80, 90, 110], 8, 38));

  // Province choropleth fills
  lys.push(new PolygonLayer({
    id: 'ana-province-fill', data: PROVINCES,
    getPolygon: (d: typeof PROVINCES[0]) => d.polygon as unknown as number[][],
    getFillColor: (d: typeof PROVINCES[0]) => choroColor(d[m as keyof typeof d] as number, m),
    getLineColor: (d: typeof PROVINCES[0]) => choroLineColor(d[m as keyof typeof d] as number, m),
    lineWidthMinPixels: 2,
    stroked: true, filled: true,
    pickable: true,
  }));

  // Proportional circles at province centers
  lys.push(new ScatterplotLayer({
    id: 'ana-prop-circles', data: PROVINCES,
    getPosition: (d: typeof PROVINCES[0]) => d.center,
    getRadius: (d: typeof PROVINCES[0]) => {
      const val = d[m as keyof typeof d] as number;
      return (val / METRIC_MAX[m]) * 22000;
    },
    getFillColor: [0,0,0,0],
    getLineColor: (d: typeof PROVINCES[0]) => choroLineColor(d[m as keyof typeof d] as number, m),
    stroked: true, lineWidthMinPixels: 2, radiusUnits: 'meters',
  }));

  // Province label + value
  lys.push(new TextLayer({
    id: 'ana-province-lbl', data: PROVINCES,
    getPosition: (d: typeof PROVINCES[0]) => [...d.center, 0] as [number,number,number],
    getText: (d: typeof PROVINCES[0]) => {
      const val = d[m as keyof typeof d] as number;
      let display = '';
      if (m === 'revenue')   display = `$${(val/1e6).toFixed(1)}M`;
      else if (m === 'growth') display = `+${val}%`;
      else if (m === 'occupancy' || m === 'ecoScore') display = `${val}%`;
      else display = val.toLocaleString();
      return `${d.name}\n${display}`;
    },
    getSize: 13, getColor: [30,30,30,220],
    fontWeight: 700, fontFamily: 'Inter, sans-serif',
    getTextAnchor: 'middle' as const, getAlignmentBaseline: 'center' as const,
    background: true,
    getBackgroundColor: [255,255,255,140],
    backgroundPadding: [4,3,4,3],
    characterSet: 'auto',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any));

  return lys.filter(Boolean) as import('@deck.gl/core').Layer[];
};
