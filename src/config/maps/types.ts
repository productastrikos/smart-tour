import type { Layer } from '@deck.gl/core';
import type { Attraction, Alert } from '../../types';

export type PageMode = 'overview' | 'digitalTwin' | 'mobility' | 'sustainability' | 'incidents' | 'analytics' | 'events' | 'cctv';

export interface PageMapConfig {
  basemap: string;
  initialView: { longitude: number; latitude: number; zoom: number; pitch: number; bearing: number };
  accent: string;
  title: string;
  subtitle: string;
  particles: 'tourism' | 'mobility' | 'none';
  cssOverlay: 'grid' | 'grid-heavy' | 'scanline' | 'none';
}

export interface LayerContext {
  attractions:       Attraction[] | null;
  alerts:            Alert[] | null;
  activeLayers:      string[];
  visitorScale:      number;
  tourismParticles:  TourismParticle[];
  mobilityParticles: MobilityParticle[];
  particleTick:      number;
  metric:            string; // for analytics choropleth
}

export interface TourismParticle  { ri: number; t: number; speed: number }
export interface MobilityParticle { si: number; t: number; speed: number }

export type LayerBuilder = (ctx: LayerContext) => Layer[];
