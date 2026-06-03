import React, { useMemo, useEffect, useRef, useState } from 'react';
import DeckGL from '@deck.gl/react';
import { Map } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Box, Typography } from '@mui/material';

import { useMapStore } from '../../store/mapStore';
import { useAttractions, useAlerts } from '../../hooks/useTourismData';
import {
  PAGE_CONFIGS, PAGE_BUILDERS,
  TOURISM_ROUTES, ROAD_SEGMENTS,
} from '../../config/maps';
import type { PageMode, TourismParticle, MobilityParticle } from '../../config/maps';

export type { PageMode };

// ─── Bezier helper ────────────────────────────────────────
function ctrlPoint(from: [number,number], to: [number,number], bend = 0.28): [number,number] {
  const dx = to[0]-from[0]; const dy = to[1]-from[1];
  return [(from[0]+to[0])/2+dy*bend, (from[1]+to[1])/2-dx*bend];
}

type TourismRoute = typeof TOURISM_ROUTES[0];
type RoadSegment  = typeof ROAD_SEGMENTS[0];

const TOURISM_ROUTES_CTRL = TOURISM_ROUTES.map((r: TourismRoute) => ({ ...r, ctrl: ctrlPoint(r.from, r.to) }));
const PARTICLES_PER_ROUTE = 20;
const PARTICLES_PER_ROAD  = 12;

function makeTourismParticles(): TourismParticle[] {
  return TOURISM_ROUTES_CTRL.flatMap((_r: TourismRoute & { ctrl: [number,number] }, ri: number) =>
    Array.from({ length: PARTICLES_PER_ROUTE }, (_: unknown, i: number) => ({
      ri, t: (i / PARTICLES_PER_ROUTE) + Math.random() * 0.04,
      speed: 0.0026 + Math.random() * 0.0022,
    }))
  );
}

function makeMobilityParticles(): MobilityParticle[] {
  return ROAD_SEGMENTS.flatMap((seg: RoadSegment, si: number) => {
    const cnt = Math.round(PARTICLES_PER_ROAD + seg.congestion * 16);
    return Array.from({ length: cnt }, (_: unknown, i: number) => ({
      si, t: (i / cnt) + Math.random() * 0.03,
      speed: (0.0035 - seg.congestion * 0.0015) + Math.random() * 0.002,
    }));
  });
}

// ─── Base map style library ───────────────────────────────
// All CartoDB styles are free and require no API key.
const BASEMAP_URLS: Record<string, string> = {
  dark:    'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light:   'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  street:  'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
  terrain: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
};

// Satellite style uses Esri World Imagery (no key required for basic tiles)
const SATELLITE_STYLE = {
  version: 8 as const,
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {
    satellite: {
      type: 'raster' as const,
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      attribution: '© Esri',
    },
  },
  layers: [{ id: 'satellite-layer', type: 'raster' as const, source: 'satellite' }],
};

// ─── Component ───────────────────────────────────────────
interface Props {
  height?:             string;
  pageMode?:           PageMode;
  onAttractionClick?: (id: string) => void;
  metric?:             string;
}

export default function MapEngine({
  height = '100%',
  pageMode = 'overview',
  onAttractionClick,
  metric = 'revenue',
}: Props) {
  const { baseMap, activeLayers } = useMapStore();
  const attractions               = useAttractions();
  const alertsData                = useAlerts();

  const config  = PAGE_CONFIGS[pageMode];
  const builder = PAGE_BUILDERS[pageMode];

  // ── Particle system (RAF) ──────────────────────────────
  const tourismParticlesRef  = useRef<TourismParticle[]>(makeTourismParticles());
  const mobilityParticlesRef = useRef<MobilityParticle[]>(makeMobilityParticles());
  const [particleTick, setParticleTick] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const needsTourism  = config.particles === 'tourism';
    const needsMobility = config.particles === 'mobility';
    if (!needsTourism && !needsMobility) return;

    const tick = () => {
      if (needsTourism) {
        tourismParticlesRef.current = tourismParticlesRef.current.map(p => ({
          ...p, t: p.t >= 1 ? Math.random() * 0.08 : p.t + p.speed,
        }));
      }
      if (needsMobility) {
        mobilityParticlesRef.current = mobilityParticlesRef.current.map(p => ({
          ...p, t: p.t >= 1 ? Math.random() * 0.06 : p.t + p.speed,
        }));
      }
      setParticleTick(n => n + 1);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [pageMode, config.particles]);

  // ── Build Deck.gl layers ───────────────────────────────
  const layers = useMemo(() => {
    const attractionsWithClick = attractions?.map(a => ({
      ...a, _onClick: onAttractionClick,
    })) ?? null;

    return builder({
      attractions: attractionsWithClick ?? attractions,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alerts: alertsData as any,
      activeLayers,
      visitorScale: 1,
      tourismParticles:  tourismParticlesRef.current,
      mobilityParticles: mobilityParticlesRef.current,
      particleTick,
      metric,
    });
  }, [pageMode, activeLayers, attractions, alertsData, particleTick, metric]);

  // ── Resolve map style ──────────────────────────────────
  // 'dark' → use each page's own configured basemap (allows per-page variation)
  // Any other selection → user override applied globally across all pages
  const resolvedMapStyle: string | typeof SATELLITE_STYLE =
    baseMap === 'satellite' ? SATELLITE_STYLE :
    baseMap !== 'dark'      ? (BASEMAP_URLS[baseMap] ?? config.basemap) :
                              config.basemap;

  // ── CSS overlays ───────────────────────────────────────
  const overlayStyles = {
    grid: {
      backgroundImage: 'linear-gradient(rgba(0,200,107,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,107,0.025) 1px,transparent 1px)',
      backgroundSize: '80px 80px',
    },
    'grid-heavy': {
      backgroundImage: 'linear-gradient(rgba(6,182,212,0.055) 1px,transparent 1px),linear-gradient(90deg,rgba(6,182,212,0.055) 1px,transparent 1px)',
      backgroundSize: '60px 60px',
    },
    scanline: {
      backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,0.04) 3px,rgba(0,0,0,0.04) 4px)',
    },
    none: {},
  };
  const overlay = overlayStyles[config.cssOverlay] ?? {};

  return (
    <Box sx={{ position: 'relative', height, width: '100%', bgcolor: '#0A0E1A' }}>
      <DeckGL
        key={pageMode}
        initialViewState={config.initialView}
        controller={{ touchRotate: true, touchZoom: true, dragRotate: true }}
        layers={layers}
        style={{ position: 'absolute', top: '0', left: '0', right: '0', bottom: '0' }}
        getCursor={({ isHovering }: { isHovering: boolean }) => isHovering ? 'pointer' : 'grab'}
      >
        {/* Pass style as-is — MapLibre accepts both string URLs and style objects */}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Map mapStyle={resolvedMapStyle as any} reuseMaps attributionControl={false} />
      </DeckGL>

      {/* CSS grid / scanline overlay */}
      {config.cssOverlay !== 'none' && (
        <Box sx={{ position:'absolute', inset:0, pointerEvents:'none', zIndex:10, ...overlay }} />
      )}

      {/* Radial vignette */}
      <Box sx={{
        position:'absolute', inset:0, pointerEvents:'none', zIndex:10,
        background:'radial-gradient(ellipse at center,transparent 30%,rgba(10,14,26,0.5) 100%)',
      }} />

      {/* Page context badge */}
      <Box sx={{
        position:'absolute', bottom:8, left:72, zIndex:20,
        px:1.5, py:0.4, borderRadius:1.5,
        bgcolor:'rgba(10,14,26,0.72)', backdropFilter:'blur(8px)',
        border:`1px solid ${config.accent}28`,
        pointerEvents:'none',
      }}>
        <Typography sx={{ fontSize:9, fontWeight:700, color:config.accent, letterSpacing:1, textTransform:'uppercase', lineHeight:1 }}>
          {config.title}
        </Typography>
      </Box>

      {/* Attribution */}
      <Box sx={{ position:'absolute', bottom:4, right:8, zIndex:20, pointerEvents:'none' }}>
        <Typography sx={{ fontSize:8, color:'rgba(255,255,255,0.14)', fontFamily:'monospace' }}>
          Deck.gl · MapLibre · © CartoDB
        </Typography>
      </Box>
    </Box>
  );
}
