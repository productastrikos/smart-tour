import React, { useState } from 'react';
import { Box } from '@mui/material';
import { AnimatePresence } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import FloatingKPIStrip from '../../components/floating/FloatingKPIStrip';
import FloatingLayerControl from '../../components/floating/FloatingLayerControl';
import TourismHealthScore from '../../components/floating/TourismHealthScore';
import FloatingAIInsights from '../../components/floating/FloatingAIInsights';
import FloatingAlerts from '../../components/floating/FloatingAlerts';
import ContextualPanel from '../../components/floating/ContextualPanel';
import { useAttractions } from '../../hooks/useTourismData';
import type { Attraction } from '../../types';

export default function CommandCenterPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const attractions = useAttractions();

  const selected: Attraction | null =
    attractions?.find((a) => a.id === selectedId) ?? null;

  return (
    <Box sx={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
      {/* ── Full-screen map ─────────────────────────────── */}
      <MapEngine
        height="100%"
        pageMode="overview"
        onAttractionClick={(id) =>
          setSelectedId((prev) => (prev === id ? null : id))
        }
      />

      {/* ── Floating KPI strip ─────────────────────────── */}
      <FloatingKPIStrip />

      {/* ── Layer control ──────────────────────────────── */}
      <FloatingLayerControl />

      {/* ── Tourism health score ───────────────────────── */}
      <TourismHealthScore />

      {/* ── Contextual attraction panel ────────────────── */}
      <AnimatePresence>
        {selected && (
          <ContextualPanel
            attraction={selected}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>

      {/* ── Floating alerts ────────────────────────────── */}
      <FloatingAlerts />

      {/* ── AI Insights ────────────────────────────────── */}
      <FloatingAIInsights />

    </Box>
  );
}
