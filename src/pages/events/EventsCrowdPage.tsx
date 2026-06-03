import { useState, type ReactElement } from 'react';
import {
  Box, Paper, Typography, Chip, Stack, Divider,
  ToggleButtonGroup, ToggleButton,
} from '@mui/material';
import {
  MdEvent, MdDirectionsBus, MdLocalParking, MdAccessTime, MdPeople,
  MdMusicNote, MdSurfing, MdDirectionsBoat, MdWork,
  MdCelebration, MdDirectionsRun, MdLocalFlorist, MdLocationOn,
} from 'react-icons/md';
import { FaRoute } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import LiveOpsPanel from '../../components/floating/LiveOpsPanel';
import eventsData from '../../data/events.json';
import type { TourismEvent } from '../../types';

type EventStatus = 'active' | 'upcoming' | 'ended' | 'all';

const EVENTS = eventsData.events as TourismEvent[];

function impactChipColor(impact: string) {
  if (impact === 'high')   return { bg: 'rgba(239,68,68,0.15)',   text: '#EF4444' };
  if (impact === 'medium') return { bg: 'rgba(249,115,22,0.15)',  text: '#F97316' };
  return                          { bg: 'rgba(234,179,8,0.15)',   text: '#EAB308' };
}

function statusChip(status: string) {
  if (status === 'active')   return { label: '● LIVE',     bg: 'rgba(239,68,68,0.18)',  text: '#EF4444' };
  if (status === 'upcoming') return { label: '◎ UPCOMING', bg: 'rgba(249,115,22,0.15)', text: '#F97316' };
  return                            { label: '○ ENDED',    bg: 'rgba(107,114,128,0.15)',text: '#6B7280' };
}

function EventTypeIcon({ type, size = 18 }: { type: string; size?: number }) {
  const icons = {
    festival:   <MdMusicNote size={size} />,
    concert:    <MdMusicNote size={size} />,
    sports:     <MdSurfing size={size} />,
    cruise:     <MdDirectionsBoat size={size} />,
    conference: <MdWork size={size} />,
    parade:     <MdCelebration size={size} />,
    marathon:   <MdDirectionsRun size={size} />,
    holiday:    <MdLocalFlorist size={size} />,
  };
  return <Box sx={{ display: 'flex', alignItems: 'center' }}>{(icons as Record<string, ReactElement>)[type] ?? <MdLocationOn size={size} />}</Box>;
}

function BarCompare({ label, current, expected, unit = '' }: { label: string; current: number; expected: number; unit?: string }) {
  const ratio = Math.min(expected / Math.max(current, 1), 3);
  const color = ratio > 2 ? '#EF4444' : ratio > 1.5 ? '#F97316' : '#EAB308';
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>{label}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>{current}{unit}</Typography>
          <Typography variant="caption" sx={{ color, fontSize: 10, fontWeight: 700 }}>→ {expected}{unit}</Typography>
        </Box>
      </Box>
      <Box sx={{ position: 'relative', height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${(current / expected) * 100}%`, bgcolor: '#22C55E', borderRadius: 3 }} />
        <Box sx={{ position: 'absolute', left: `${(current / expected) * 100}%`, top: 0, height: '100%', width: `${((expected - current) / expected) * 100}%`, bgcolor: color, opacity: 0.7, borderRadius: '0 3px 3px 0' }} />
      </Box>
    </Box>
  );
}

function EventCard({ event, selected, onSelect }: { event: TourismEvent; selected: boolean; onSelect: () => void }) {
  const sc = statusChip(event.status);
  const ic = impactChipColor(event.impact);
  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
      <Paper
        elevation={0}
        onClick={onSelect}
        sx={{
          p: 1.2, borderRadius: 1.5, cursor: 'pointer', mb: 0.75,
          border: selected ? '1px solid rgba(249,115,22,0.5)' : '1px solid rgba(255,255,255,0.06)',
          bgcolor: selected ? 'rgba(249,115,22,0.08)' : 'rgba(255,255,255,0.03)',
          transition: 'all 0.15s',
          '&:hover': { bgcolor: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.3)' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <EventTypeIcon type={event.type} size={18} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 12, color: 'text.primary' }} noWrap>
                {event.name}
              </Typography>
              <Chip label={sc.label} size="small" sx={{ height: 14, fontSize: 8, fontWeight: 800, bgcolor: sc.bg, color: sc.text, '& .MuiChip-label': { px: 0.5 } }} />
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10, display: 'block' }}>
              📍 {event.location}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, alignItems: 'center' }}>
              <MdAccessTime size={10} color="#9CA3AF" />
              <Typography variant="caption" sx={{ fontSize: 10, color: 'text.secondary' }}>{event.startTime}–{event.endTime}</Typography>
              <MdPeople size={10} color="#9CA3AF" style={{ marginLeft: 4 }} />
              <Typography variant="caption" sx={{ fontSize: 10, color: 'text.secondary' }}>{event.expectedVisitors.toLocaleString()}</Typography>
              <Chip label={event.impact} size="small" sx={{ ml: 'auto', height: 14, fontSize: 8, fontWeight: 800, bgcolor: ic.bg, color: ic.text, '& .MuiChip-label': { px: 0.5 } }} />
            </Box>
          </Box>
        </Box>
      </Paper>
    </motion.div>
  );
}

function ImpactPanel({ event }: { event: TourismEvent }) {
  const ic = impactChipColor(event.impact);
  const { t } = useTranslation();
  return (
    <motion.div key={event.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 1.5, border: '1px solid rgba(249,115,22,0.2)', bgcolor: 'rgba(249,115,22,0.05)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <EventTypeIcon type={event.type} size={18} />
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: 12, display: 'block' }}>{event.name}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>{t('events.impactSim')}</Typography>
          </Box>
          <Chip label={event.impact.toUpperCase()} size="small" sx={{ ml: 'auto', height: 16, fontSize: 9, fontWeight: 800, bgcolor: ic.bg, color: ic.text }} />
        </Box>

        <Divider sx={{ mb: 1, borderColor: 'rgba(255,255,255,0.06)' }} />

        <Stack spacing={1}>
          {/* Traffic */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
              <FaRoute size={11} color="#F97316" />
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5, color: '#F97316' }}>{t('events.trafficPrediction')}</Typography>
            </Box>
            <BarCompare label={t('events.travelTime')} current={event.currentTravelMin} expected={event.expectedTravelMin} unit=" min" />
          </Box>

          {/* Parking */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
              <MdLocalParking size={11} color="#3B82F6" />
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5, color: '#3B82F6' }}>{t('events.parkingCapacity')}</Typography>
            </Box>
            <BarCompare label={t('events.parkingFill')} current={event.parkingCurrentPct} expected={event.parkingExpectedPct} unit="%" />
          </Box>

          {/* Transport */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
              <MdDirectionsBus size={11} color="#10B981" />
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5, color: '#10B981' }}>{t('events.publicTransport')}</Typography>
            </Box>
            <BarCompare label={t('events.riderDemand')} current={event.transitNormal} expected={event.transitExpected} unit=" riders" />
          </Box>

          {/* Affected roads */}
          {event.affectedRoads.length > 0 && (
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5, color: '#EF4444', display: 'block', mb: 0.5 }}>
                ⚠ {t('events.affectedRoads')}
              </Typography>
              {event.affectedRoads.map(r => (
                <Typography key={r} variant="caption" sx={{ fontSize: 10, color: 'text.secondary', display: 'block' }}>• {r}</Typography>
              ))}
            </Box>
          )}

          {/* AI Recommendations */}
          {event.aiActions.length > 0 && (
            <Box sx={{ p: 1, borderRadius: 1, bgcolor: 'rgba(0,168,107,0.08)', border: '1px solid rgba(0,168,107,0.2)' }}>
              <Typography variant="caption" sx={{ fontWeight: 800, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5, color: '#00A86B', display: 'block', mb: 0.5 }}>
                {t('events.aiRecommendations')}
              </Typography>
              {event.aiActions.map((a, i) => (
                <Typography key={i} variant="caption" sx={{ fontSize: 10, color: 'text.secondary', display: 'block', mb: 0.25 }}>
                  → {a}
                </Typography>
              ))}
            </Box>
          )}
        </Stack>
      </Paper>
    </motion.div>
  );
}

export default function EventsCrowdPage() {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<EventStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(EVENTS.find(e => e.status === 'active')?.id ?? null);

  const filtered = EVENTS.filter(e =>
    statusFilter === 'all' || e.status === statusFilter
  );
  const selectedEvent = EVENTS.find(e => e.id === selectedId) ?? null;

  const activeCount   = EVENTS.filter(e => e.status === 'active').length;
  const upcomingCount = EVENTS.filter(e => e.status === 'upcoming').length;
  const totalVisitors = EVENTS.filter(e => e.status !== 'ended').reduce((s, e) => s + e.expectedVisitors, 0);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Header ───────────────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 1, gap: 2, flexShrink: 0 }}>
        <MdEvent size={20} color="#F97316" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('events.title')}</Typography>
        <Chip label={`${activeCount} ${t('common.live')}`} size="small" sx={{ bgcolor: 'rgba(239,68,68,0.18)', color: '#EF4444', fontWeight: 800, fontSize: 10 }} />
        <Chip label={`${upcomingCount} ${t('events.upcoming')}`} size="small" sx={{ bgcolor: 'rgba(249,115,22,0.15)', color: '#F97316', fontWeight: 700, fontSize: 10 }} />
        <Chip label={`${totalVisitors.toLocaleString()} expected visitors`} size="small" sx={{ bgcolor: 'rgba(107,114,128,0.15)', color: '#9CA3AF', fontWeight: 600, fontSize: 10 }} />
      </Box>

      {/* ── Main content ─────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, pb: 1, overflow: 'hidden', minHeight: 0 }}>

        {/* Map */}
        <Box sx={{ flex: 1, borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
          <MapEngine height="100%" pageMode="events" />
          <LiveOpsPanel events={EVENTS} />
        </Box>

        {/* Right panel */}
        <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 1, overflow: 'hidden' }}>

          {/* Crowd summary bar */}
          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 1.5, flexShrink: 0 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 1 }}>
              {t('events.crowdStatus')}
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1 }}>
              {[
                { label: 'Live Events', value: activeCount, color: '#EF4444' },
                { label: 'Total Expected', value: `${(totalVisitors/1000).toFixed(0)}k`, color: '#F97316' },
                { label: 'High Impact', value: EVENTS.filter(e => e.impact === 'high' && e.status !== 'ended').length, color: '#EAB308' },
              ].map(({ label, value, color }) => (
                <Box key={label} sx={{ p: 0.75, borderRadius: 1, bgcolor: `${color}11`, border: `1px solid ${color}30`, textAlign: 'center' }}>
                  <Typography sx={{ fontWeight: 800, color, fontSize: 16 }}>{value}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9 }}>{label}</Typography>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* Filter tabs */}
          <ToggleButtonGroup
            value={statusFilter} exclusive
            onChange={(_, v) => v && setStatusFilter(v as EventStatus)}
            size="small" sx={{ flexShrink: 0 }}
          >
            {(['all', 'active', 'upcoming', 'ended'] as EventStatus[]).map(f => (
              <ToggleButton key={f} value={f as string} sx={{
                flex: 1, py: 0.25, fontSize: 10, fontWeight: 700, textTransform: 'capitalize',
                '&.Mui-selected': {
                  bgcolor: f === 'active' ? 'rgba(239,68,68,0.15)' : f === 'upcoming' ? 'rgba(249,115,22,0.15)' : 'rgba(0,168,107,0.12)',
                  color: f === 'active' ? '#EF4444' : f === 'upcoming' ? '#F97316' : '#00A86B',
                },
              }}>
                {t(`events.${f}`, f)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {/* Events list */}
          <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5 }}>
            {filtered.map(event => (
              <EventCard
                key={event.id}
                event={event}
                selected={selectedId === event.id}
                onSelect={() => setSelectedId(prev => prev === event.id ? null : event.id)}
              />
            ))}
          </Box>

          {/* Impact simulation for selected event */}
          <AnimatePresence mode="wait">
            {selectedEvent && selectedEvent.status !== 'ended' && (
              <Box sx={{ flexShrink: 0, maxHeight: 340, overflowY: 'auto' }}>
                <ImpactPanel key={selectedEvent.id} event={selectedEvent} />
              </Box>
            )}
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
}
