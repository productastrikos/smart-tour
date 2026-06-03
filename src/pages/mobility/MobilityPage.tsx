import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAutoTranslate } from '../../hooks/useAutoTranslate';
import {
  Box, Paper, Typography, Stack, Chip, Divider, LinearProgress,
  Tab, Tabs,
} from '@mui/material';
import {
  MdDirectionsBus, MdFlight, MdLocalParking, MdWarning, MdEvent,
  MdCamera, MdDirectionsBoat, MdSpeed, MdLocationOn, MdElectricBolt,
  MdLandslide, MdWater, MdConstruction,
  MdCrisisAlert, MdReportProblem, MdNotificationsActive,
} from 'react-icons/md';
import { FaRoute, FaVideo } from 'react-icons/fa';
import { motion } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import { useMobility } from '../../hooks/useTourismData';
import mobilityData from '../../data/mobility.json';
import eventsData from '../../data/events.json';
import busData from '../../data/busRoutes.json';
import parkingData from '../../data/parking.json';
import type { TourismEvent } from '../../types';

// ── Types ──────────────────────────────────────────────────────────────────────
type Horizon = 0 | 30 | 60 | 120 | 240;

const HORIZONS: { label: string; value: Horizon }[] = [
  { label: 'Now',    value: 0 },
  { label: '+30 min',value: 30 },
  { label: '+1 hr',  value: 60 },
  { label: '+2 hr',  value: 120 },
  { label: '+4 hr',  value: 240 },
];

const ACTIVE_EVENTS  = (eventsData.events as TourismEvent[]).filter(e => e.status === 'active');
const HIGH_IMPACT_EVENTS = ACTIVE_EVENTS.filter(e => e.impact === 'high');

// Project congestion based on time horizon + active events
function projectCongestion(base: number, horizon: Horizon): number {
  if (horizon === 0) return base;
  const factor = HIGH_IMPACT_EVENTS.length > 0 ? 1 + (horizon / 240) * 0.4 : 1 + (horizon / 240) * 0.1;
  return Math.min(base * factor, 1.0);
}
function projectParking(base: number, horizon: Horizon): number {
  if (horizon === 0) return base;
  const factor = HIGH_IMPACT_EVENTS.length > 0 ? 1 + (horizon / 240) * 0.2 : 1 + (horizon / 240) * 0.05;
  return Math.min(base * factor, 1.0);
}

// ── Colors ─────────────────────────────────────────────────────────────────────
function congestionBg(pct: number) {
  if (pct < 40) return { bg: 'rgba(34,197,94,0.12)',  text: '#22C55E', label: 'Free Flow' };
  if (pct < 60) return { bg: 'rgba(234,179,8,0.12)',  text: '#EAB308', label: 'Moderate'  };
  if (pct < 80) return { bg: 'rgba(249,115,22,0.12)', text: '#F97316', label: 'Heavy'     };
  return              { bg: 'rgba(239,68,68,0.12)',   text: '#EF4444', label: 'Severe'    };
}
/** Auto-translating Typography — safe to use inside .map() */
function AutoText({ text, variant, sx }: { text: string; variant?: 'caption' | 'body1' | 'body2'; sx?: object }) {
  const translated = useAutoTranslate(text);
  return <Typography variant={variant} sx={sx}>{translated}</Typography>;
}

function parkingBg(pct: number) {
  if (pct < 70) return '#22C55E';
  if (pct < 90) return '#EAB308';
  return              '#EF4444';
}
function busOccBg(occ: number) {
  if (occ < 0.70) return { bg: 'rgba(34,197,94,0.15)',  text: '#22C55E' };
  if (occ < 0.90) return { bg: 'rgba(234,179,8,0.15)',  text: '#EAB308' };
  return                 { bg: 'rgba(239,68,68,0.15)',   text: '#EF4444' };
}
function impactColor(impact: string) {
  if (impact === 'high')   return '#EF4444';
  if (impact === 'medium') return '#F97316';
  return '#EAB308';
}

// ── Transport health score ─────────────────────────────────────────────────────
function HealthScore({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <Box sx={{ textAlign: 'center' }}>
      <Typography sx={{ fontWeight: 800, fontSize: 22, color, lineHeight: 1 }}>{score}</Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9, display: 'block' }}>{label}</Typography>
    </Box>
  );
}

// ── Road status bar ────────────────────────────────────────────────────────────
function RoadStatusBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
        <Typography variant="caption" sx={{ fontSize: 10, color }}>{label}</Typography>
        <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 700, color }}>{count} roads ({Math.round(count/total*100)}%)</Typography>
      </Box>
      <LinearProgress variant="determinate" value={count/total*100}
        sx={{ height: 5, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.06)', '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 2 } }} />
    </Box>
  );
}

// ── Tab panels ─────────────────────────────────────────────────────────────────
function TrafficTab({ horizon }: { horizon: Horizon }) {
  const { t } = useTranslation();
  const roads = mobilityData.transport.roads;
  const allSegments = [
    { name: 'Route 27 (SJO – Jacó)',    congestion: 0.72, delay: 35, cause: 'Music Festival' },
    { name: 'Route 32 (SJO – Limón)',   congestion: 0.88, delay: 42, cause: 'High traffic' },
    { name: 'Cartago Ring',             congestion: 0.80, delay: 28, cause: 'Conference' },
    { name: 'LIR – Tamarindo',          congestion: 0.72, delay: 27, cause: 'Surf Championship' },
    { name: 'Route 1 (Pan-Am N)',        congestion: 0.45, delay: 8,  cause: null },
    { name: 'Route 34 (Pacific Coast)', congestion: 0.30, delay: 0,  cause: null },
  ];
  const projected = allSegments.map(s => ({
    ...s,
    congestion: projectCongestion(s.congestion, horizon),
    delay: Math.round(s.delay * (1 + horizon/240 * 0.5)),
  }));

  const free     = projected.filter(s => s.congestion < 0.40).length;
  const moderate = projected.filter(s => s.congestion >= 0.40 && s.congestion < 0.60).length;
  const heavy    = projected.filter(s => s.congestion >= 0.60 && s.congestion < 0.80).length;
  const severe   = projected.filter(s => s.congestion >= 0.80).length;
  const total    = projected.length;

  return (
    <Stack spacing={1.2}>
      {/* Road network status */}
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', display: 'block', mb: 1 }}>
          {t('mobilityOps.roadStatus')}
        </Typography>
        <Stack spacing={0.6}>
          <RoadStatusBar label={t('mobilityOps.freeFlow')}  count={free}     total={total} color="#22C55E" />
          <RoadStatusBar label={t('mobilityOps.moderate')}   count={moderate} total={total} color="#EAB308" />
          <RoadStatusBar label={t('mobilityOps.heavy')}      count={heavy}    total={total} color="#F97316" />
          <RoadStatusBar label={t('mobilityOps.severe')}     count={severe}   total={total} color="#EF4444" />
        </Stack>
        <Box sx={{ mt: 1, display: 'flex', gap: 1, justifyContent: 'space-between' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#3B82F6' }}>{Math.round(projectCongestion(roads.congestionIndex/100, horizon)*100)}%</Typography>
            <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{t('mobilityOps.avgCongestion')}</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#F97316' }}>{roads.closures}</Typography>
            <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{t('mobilityOps.closures')}</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#EAB308' }}>{roads.avgTravelTime + Math.round(horizon*0.2)}m</Typography>
            <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{t('mobilityOps.avgTravel')}</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Top congested roads */}
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', display: 'block', mb: 0.75 }}>
          {t('mobilityOps.congestionHotspots')}
        </Typography>
        {projected.sort((a,b) => b.congestion - a.congestion).map((seg) => {
          const c = congestionBg(Math.round(seg.congestion*100));
          return (
            <Box key={seg.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.6, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: c.text, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 600 }} noWrap>{seg.name}</Typography>
                {seg.cause && <AutoText text={`→ ${seg.cause}`} variant="caption" sx={{ fontSize: 9, color: c.text, display: 'block' }} />}
              </Box>
              <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                <Chip label={`${Math.round(seg.congestion*100)}%`} size="small" sx={{ height: 16, fontSize: 8, fontWeight: 800, bgcolor: c.bg, color: c.text }} />
                {seg.delay > 0 && <Typography variant="caption" sx={{ fontSize: 9, color: c.text, display: 'block' }}>+{seg.delay}m</Typography>}
              </Box>
            </Box>
          );
        })}
      </Paper>

      {/* Traffic incidents */}
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5, border: '1px solid rgba(239,68,68,0.15)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
          <MdWarning size={12} color="#EF4444" />
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: '#EF4444' }}>
            {t('mobilityOps.activeIncidents')}
          </Typography>
        </Box>
        {[
          { icon: <MdLandslide size={16} color="#EF4444" />, titleKey: 'Landslide – Route 32', severityKey: 'mobilityOps.severe', sevColor: '#EF4444', sevBg: 'rgba(239,68,68,0.15)', clear: '18:00', typeKey: 'mobilityOps.roadClosure' },
          { icon: <MdWater size={16} color="#F97316" />, titleKey: 'Flooding – Pacific Coast', severityKey: 'mobilityOps.moderate', sevColor: '#F97316', sevBg: 'rgba(249,115,22,0.15)', clear: '20:30', typeKey: 'mobilityOps.roadClosure' },
          { icon: <MdConstruction size={16} color="#EAB308" />, titleKey: 'Road work – Route 1', severityKey: 'mobilityOps.minor', sevColor: '#EAB308', sevBg: 'rgba(234,179,8,0.15)', clear: '17:00', typeKey: 'mobilityOps.laneClosure' },
        ].map((inc) => (
          <Box key={inc.titleKey} sx={{ py: 0.6, borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.1 }}>{inc.icon}</Box>
            <Box sx={{ flex: 1 }}>
              <AutoText text={inc.titleKey} variant="caption" sx={{ fontSize: 10, fontWeight: 700, display: 'block' }} />
              <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{t(inc.typeKey)} · {t('mobilityOps.clears')} {inc.clear}</Typography>
            </Box>
            <Chip label={t(inc.severityKey)} size="small" sx={{ height: 14, fontSize: 8, fontWeight: 700, bgcolor: inc.sevBg, color: inc.sevColor }} />
          </Box>
        ))}
      </Paper>
    </Stack>
  );
}

function EventsTab() {
  const { t } = useTranslation();
  return (
    <Stack spacing={1}>
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5, border: '1px solid rgba(249,115,22,0.15)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
          <MdEvent size={12} color="#F97316" />
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: '#F97316' }}>
            {t('mobilityOps.activeEventsAffecting')}
          </Typography>
        </Box>
        {ACTIVE_EVENTS.map(evt => (
          <Box key={evt.id} sx={{ py: 0.75, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 11 }}>{evt.name}</Typography>
              <Chip label={evt.impact.toUpperCase()} size="small" sx={{ height: 14, fontSize: 8, fontWeight: 800, bgcolor: `${impactColor(evt.impact)}20`, color: impactColor(evt.impact) }} />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}><MdLocationOn size={10} color="#6B7280" /><Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9 }}>{evt.location}</Typography></Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0.5, mt: 0.5 }}>
              <Box sx={{ p: 0.5, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.04)', textAlign: 'center' }}>
                <Typography sx={{ fontWeight: 800, fontSize: 13, color: impactColor(evt.impact) }}>{(evt.expectedVisitors/1000).toFixed(1)}k</Typography>
                <Typography variant="caption" sx={{ fontSize: 8, color: 'text.secondary' }}>{t('mobilityOps.visitors')}</Typography>
              </Box>
              <Box sx={{ p: 0.5, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.04)', textAlign: 'center' }}>
                <Typography sx={{ fontWeight: 800, fontSize: 13, color: '#F97316' }}>{evt.affectedRoads.length}</Typography>
                <Typography variant="caption" sx={{ fontSize: 8, color: 'text.secondary' }}>{t('mobilityOps.roadsHit')}</Typography>
              </Box>
              <Box sx={{ p: 0.5, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.04)', textAlign: 'center' }}>
                <Typography sx={{ fontWeight: 800, fontSize: 13, color: '#3B82F6' }}>+{Math.round(evt.transitExpected/evt.transitNormal * 8 - 8)}</Typography>
                <Typography variant="caption" sx={{ fontSize: 8, color: 'text.secondary' }}>{t('mobilityOps.extraBuses')}</Typography>
              </Box>
            </Box>
            <Box sx={{ mt: 0.5 }}>
              {evt.affectedRoads.slice(0,2).map(r => (
                <Box key={r} sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}><MdWarning size={9} color="#EF4444" /><Typography variant="caption" sx={{ fontSize: 9, color: '#EF4444' }}>{r}</Typography></Box>
              ))}
            </Box>
          </Box>
        ))}
      </Paper>
    </Stack>
  );
}

function TransitTab({ horizon }: { horizon: Horizon }) {
  const { t } = useTranslation();
  const mtr = mobilityData.transport;
  const busRoutes = busData.routes;
  const occupancyScale = 1 + horizon / 240 * 0.2;
  return (
    <Stack spacing={1}>
      {/* Bus operations */}
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
          <MdDirectionsBus size={13} color="#3B82F6" />
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary' }}>
            {t('mobilityOps.busOps')}
          </Typography>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75, mb: 1 }}>
          {[
            { label: t('mobilityOps.activeRoutes'), value: '48', color: '#3B82F6' },
            { label: t('mobilityOps.onTime'),       value: '91%', color: '#22C55E' },
            { label: t('mobilityOps.delayed'),       value: '4',   color: '#F97316' },
            { label: t('mobilityOps.suspended'),     value: '1',   color: '#EF4444' },
          ].map(({ label, value, color }) => (
            <Box key={label} sx={{ p: 0.75, borderRadius: 1, bgcolor: `${color}10`, border: `1px solid ${color}25`, textAlign: 'center' }}>
              <Typography sx={{ fontWeight: 800, fontSize: 16, color }}>{value}</Typography>
              <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{label}</Typography>
            </Box>
          ))}
        </Box>
        {busRoutes.map(route => {
          const occ = Math.min(route.occupancy * occupancyScale, 1.0);
          const c = busOccBg(occ);
          return (
            <Box key={route.id} sx={{ py: 0.5, borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: 1, bgcolor: route.color, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 600 }} noWrap>{route.name}</Typography>
                <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary', display: 'block' }}>every {route.frequency}m</Typography>
              </Box>
              <Chip label={`${Math.round(occ*100)}%`} size="small" sx={{ height: 14, fontSize: 8, fontWeight: 800, bgcolor: c.bg, color: c.text }} />
            </Box>
          );
        })}
      </Paper>

      {/* Shuttle & Ferry */}
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
          <MdDirectionsBoat size={13} color="#06B6D4" />
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary' }}>
            {t('mobilityOps.shuttlesFerries')}
          </Typography>
        </Box>
        {[
          { label: t('mobilityOps.activeRoutes'), value: `${mtr.shuttles.active}`, sub: `${mtr.shuttles.routes} routes · ${(Math.min(mtr.shuttles.passengers * occupancyScale, mtr.shuttles.passengers * 1.3) | 0).toLocaleString()} passengers`, color: '#3B82F6' },
          { label: t('transport.onTime'),          value: `${mtr.ferries.onTime}%`, sub: `${mtr.ferries.active} routes running`, color: '#06B6D4' },
        ].map(({ label, value, sub, color }) => (
          <Box key={label} sx={{ py: 0.6, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ fontSize: 10, color: 'text.secondary' }}>{label}</Typography>
              <Typography variant="caption" sx={{ fontSize: 13, fontWeight: 800, color }}>{value}</Typography>
            </Box>
            <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{sub}</Typography>
          </Box>
        ))}
      </Paper>

      {/* Air operations */}
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
          <MdFlight size={13} color="#8B5CF6" />
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary' }}>
            {t('mobilityOps.airOps')}
          </Typography>
        </Box>
        {[
          { airport: 'SJO Juan Santamaría', arrivals: 42, ontime: 88, tourists: 4500 },
          { airport: 'LIR Liberia Int\'l',  arrivals: 18, ontime: 94, tourists: 2200 },
          { airport: 'TBQ Tobías Bolaños',  arrivals: 12, ontime: 91, tourists: 890 },
        ].map(a => (
          <Box key={a.airport} sx={{ py: 0.6, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 600 }}>{a.airport}</Typography>
              <Chip label={`${a.ontime}%`} size="small" sx={{ height: 14, fontSize: 8, fontWeight: 700, bgcolor: a.ontime >= 90 ? 'rgba(34,197,94,0.15)' : 'rgba(249,115,22,0.15)', color: a.ontime >= 90 ? '#22C55E' : '#F97316' }} />
            </Box>
            <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{a.arrivals} arrivals · {a.tourists.toLocaleString()} tourists</Typography>
          </Box>
        ))}
      </Paper>
    </Stack>
  );
}

function ParkingTab({ horizon }: { horizon: Horizon }) {
  const { t } = useTranslation();
  const lots = parkingData.lots.map(lot => ({
    ...lot,
    occupiedProjected: Math.round(Math.min(lot.occupied * (1 + horizon / 240 * (lot.event ? 0.15 : 0.05)), lot.capacity)),
  })).sort((a, b) => (b.occupiedProjected/b.capacity) - (a.occupiedProjected/a.capacity));

  const totalCap = lots.reduce((s, l) => s + l.capacity, 0);
  const totalOcc = lots.reduce((s, l) => s + l.occupiedProjected, 0);
  const overallPct = Math.round(totalOcc / totalCap * 100);

  return (
    <Stack spacing={1}>
      <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <MdLocalParking size={13} color="#8B5CF6" />
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary' }}>
              {t('mobilityOps.parkingOps')}
            </Typography>
          </Box>
          <Chip label={`Overall ${overallPct}%`} size="small" sx={{ height: 16, fontSize: 9, fontWeight: 800, bgcolor: `${parkingBg(overallPct)}20`, color: parkingBg(overallPct) }} />
        </Box>
        {lots.map(lot => {
          const pct = Math.round(lot.occupiedProjected / lot.capacity * 100);
          const color = parkingBg(pct);
          return (
            <Box key={lot.id} sx={{ mb: 0.75 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
                <Box>
                  <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 600 }}>{lot.name}</Typography>
                  {lot.event && <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><MdElectricBolt size={9} color="#F97316" /><Typography variant="caption" sx={{ fontSize: 8, color: '#F97316' }}>{lot.event}</Typography></Box>}
                </Box>
                <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                  <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 800, color }}>{pct}%</Typography>
                  <Typography variant="caption" sx={{ fontSize: 8, color: 'text.secondary', display: 'block' }}>{lot.occupiedProjected}/{lot.capacity}</Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={pct}
                sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.06)', '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 2 } }}
              />
            </Box>
          );
        })}
      </Paper>
    </Stack>
  );
}

function AlertsTab({ horizon }: { horizon: Horizon }) {
  const { t } = useTranslation();
  const aiRecs = [
    {
      priority: 'critical',
      icon: <MdCrisisAlert size={14} color="#EF4444" />,
      title: 'Route 27 Congestion — Festival Traffic',
      reason: `Music Festival (8,500 visitors) active. ${horizon > 0 ? `+${horizon}min forecast: +${Math.round(horizon * 0.3)}% worse.` : 'Peak in 45 min.'}`,
      actions: ['Deploy 8 shuttle buses on Route 27', 'Open overflow parking at Jacó north', 'Activate tourist assistance at festival zone'],
    },
    {
      priority: 'high',
      icon: <MdReportProblem size={14} color="#F97316" />,
      title: 'Manuel Antonio Parking 91% — Near Capacity',
      reason: 'Beach festival expected. Park entrance at 95% capacity.',
      actions: ['Activate park-and-ride at Quepos', 'Reroute buses via coastal road'],
    },
    {
      priority: 'high',
      icon: <MdReportProblem size={14} color="#F97316" />,
      title: 'Tamarindo Transit Surge — Surf Championship',
      reason: '5,200 visitors. LIR-Tamarindo road 72% congested.',
      actions: ['Add 6 LIR airport buses', 'Open alternate route via Santa Cruz'],
    },
    {
      priority: 'medium',
      icon: <MdNotificationsActive size={14} color="#EAB308" />,
      title: 'Route 32 Closure — Caribbean Coast',
      reason: 'Landslide. Limón cruise ship visitors impacted.',
      actions: ['Divert via Route 10 (Turrialba)', 'Notify Limón operators'],
    },
  ];

  const colors: Record<string, { bg: string; text: string; border: string }> = {
    critical: { bg: 'rgba(239,68,68,0.08)',  text: '#EF4444', border: 'rgba(239,68,68,0.25)' },
    high:     { bg: 'rgba(249,115,22,0.08)', text: '#F97316', border: 'rgba(249,115,22,0.2)'  },
    medium:   { bg: 'rgba(234,179,8,0.08)',  text: '#EAB308', border: 'rgba(234,179,8,0.2)'   },
  };

  return (
    <Stack spacing={1}>
      {aiRecs.map((rec, i) => {
        const c = colors[rec.priority];
        return (
          <motion.div key={i} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}>
            <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5, border: `1px solid ${c.border}`, bgcolor: c.bg }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mb: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.1 }}>{rec.icon}</Box>
                <Typography variant="caption" sx={{ fontWeight: 800, fontSize: 11, color: c.text, flex: 1 }}>{rec.title}</Typography>
              </Box>
              <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary', display: 'block', mb: 0.5 }}>{rec.reason}</Typography>
              <Box sx={{ mt: 0.5, p: 0.75, borderRadius: 1, bgcolor: 'rgba(0,168,107,0.06)', border: '1px solid rgba(0,168,107,0.15)' }}>
                <Typography variant="caption" sx={{ fontSize: 9, fontWeight: 800, color: '#00A86B', display: 'block', mb: 0.25 }}>{t('mobilityOps.aiRecommendations')}</Typography>
                {rec.actions.map((a, j) => (
                  <Typography key={j} variant="caption" sx={{ fontSize: 9, color: 'text.secondary', display: 'block' }}>→ {a}</Typography>
                ))}
              </Box>
            </Paper>
          </motion.div>
        );
      })}
    </Stack>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function MobilityPage() {
  const { t } = useTranslation();
  const mobilityD = useMobility();
  const [horizon, setHorizon] = useState<Horizon>(0);
  const [tab, setTab] = useState(0);

  const congIdx = Math.round(projectCongestion(mobilityD?.transport.roads.congestionIndex ?? 62, horizon) / 100 * 100);
  const healthScore = Math.max(100 - congIdx - (HIGH_IMPACT_EVENTS.length * 5), 55);
  const transitOT = 91;
  const parkingUtil = Math.round(projectParking(0.82, horizon) * 100);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 0.75, gap: 2, flexShrink: 0, flexWrap: 'wrap' }}>
        <MdSpeed size={20} color="#3B82F6" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('mobilityOps.title')}</Typography>
        <Chip label={`${t('mobilityOps.networkLabel')} ${congIdx}%`} size="small" sx={{ bgcolor: `${congIdx > 70 ? '#EF4444' : congIdx > 50 ? '#F97316' : '#22C55E'}20`, color: congIdx > 70 ? '#EF4444' : congIdx > 50 ? '#F97316' : '#22C55E', fontWeight: 700, fontSize: 10 }} />
        <Chip label={`${HIGH_IMPACT_EVENTS.length} ${t('mobilityOps.highImpactEvents')}`} size="small" sx={{ bgcolor: 'rgba(239,68,68,0.15)', color: '#EF4444', fontWeight: 700, fontSize: 10 }} />
        <Chip label={`${mobilityD?.transport.roads.closures ?? 3} ${t('mobilityOps.roadClosures')}`} size="small" sx={{ bgcolor: 'rgba(249,115,22,0.15)', color: '#F97316', fontWeight: 700, fontSize: 10 }} />
      </Box>

      {/* ── Main body ───────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, overflow: 'hidden', minHeight: 0 }}>

        {/* Map */}
        <Box sx={{ flex: 1, borderRadius: 2, overflow: 'hidden' }}>
          <MapEngine height="100%" pageMode="mobility" />
        </Box>

        {/* Right operational panel */}
        <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 1, overflow: 'hidden' }}>

          {/* Transport Health Score */}
          <Paper elevation={0} sx={{ p: 1.2, borderRadius: 1.5, flexShrink: 0 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', display: 'block', mb: 0.75 }}>
              {t('mobilityOps.healthScore')}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography sx={{ fontWeight: 900, fontSize: 28, color: healthScore >= 80 ? '#22C55E' : healthScore >= 65 ? '#EAB308' : '#EF4444', lineHeight: 1 }}>{healthScore}</Typography>
                <Typography variant="caption" sx={{ fontSize: 8, color: 'text.secondary' }}>/ 100</Typography>
                <Typography variant="caption" sx={{ fontSize: 9, fontWeight: 700, color: healthScore >= 80 ? '#22C55E' : healthScore >= 65 ? '#EAB308' : '#EF4444', display: 'block' }}>
                  {healthScore >= 80 ? t('mobilityOps.good') : healthScore >= 65 ? t('mobilityOps.degraded') : t('mobilityOps.critical')}
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.6 }}>
                <HealthScore score={`${100 - congIdx}%`as unknown as number} label={t('mobilityOps.roadsNormal')} color={100 - congIdx > 60 ? '#22C55E' : '#F97316'} />
                <HealthScore score={`${transitOT}%` as unknown as number} label={t('mobilityOps.transitOT')} color="#22C55E" />
                <HealthScore score={`${100 - parkingUtil}%` as unknown as number} label={t('mobilityOps.parkingFree')} color={100 - parkingUtil > 30 ? '#22C55E' : '#EF4444'} />
                <HealthScore score={`${89}%` as unknown as number} label={t('mobilityOps.mobilityEff')} color="#3B82F6" />
              </Box>
            </Box>
          </Paper>

          {/* Tabs */}
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="scrollable" scrollButtons="auto"
            sx={{
              flexShrink: 0, minHeight: 32,
              '& .MuiTab-root': { minHeight: 32, fontSize: 10, fontWeight: 700, py: 0.5, px: 1, textTransform: 'none', minWidth: 0 },
              '& .Mui-selected': { color: '#3B82F6' },
              '& .MuiTabs-indicator': { bgcolor: '#3B82F6' },
            }}
          >
            <Tab label={t('mobilityOps.tabTraffic')} icon={<MdSpeed size={11} />} iconPosition="start" />
            <Tab label={t('mobilityOps.tabEvents')}  icon={<MdEvent size={11} />}         iconPosition="start" />
            <Tab label={t('mobilityOps.tabTransit')} icon={<MdDirectionsBus size={11} />} iconPosition="start" />
            <Tab label={t('mobilityOps.tabParking')} icon={<MdLocalParking size={11} />}  iconPosition="start" />
            <Tab label={t('mobilityOps.tabAlerts')}  icon={<MdWarning size={11} />}       iconPosition="start" />
          </Tabs>

          {/* Tab content */}
          <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5 }}>
            {tab === 0 && <TrafficTab horizon={horizon} />}
            {tab === 1 && <EventsTab />}
            {tab === 2 && <TransitTab horizon={horizon} />}
            {tab === 3 && <ParkingTab horizon={horizon} />}
            {tab === 4 && <AlertsTab horizon={horizon} />}
          </Box>
        </Box>
      </Box>

      {/* ── Time Horizon Strip ──────────────────────────────────────────── */}
      <Box sx={{
        flexShrink: 0, display: 'flex', alignItems: 'center', gap: 0,
        px: 2, py: 0.75, borderTop: '1px solid rgba(255,255,255,0.06)',
        bgcolor: 'rgba(10,14,26,0.6)', backdropFilter: 'blur(8px)',
      }}>
        <Typography variant="caption" sx={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'text.secondary', mr: 1.5 }}>
          {t('mobilityOps.predictionHorizon')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {HORIZONS.map(h => (
            <Box
              key={h.value}
              onClick={() => setHorizon(h.value)}
              sx={{
                px: 1.5, py: 0.4, borderRadius: 1.5, cursor: 'pointer',
                bgcolor: horizon === h.value ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.04)',
                border: horizon === h.value ? '1px solid rgba(59,130,246,0.45)' : '1px solid rgba(255,255,255,0.08)',
                color: horizon === h.value ? '#3B82F6' : '#6B7280',
                fontWeight: horizon === h.value ? 800 : 500,
                fontSize: 10, transition: 'all 0.15s',
                '&:hover': { bgcolor: 'rgba(59,130,246,0.12)', color: '#3B82F6' },
              }}
            >
              {h.label}
            </Box>
          ))}
        </Box>
        <Box sx={{ ml: 'auto', display: 'flex', gap: 1.5, alignItems: 'center' }}>
          {horizon > 0 && HIGH_IMPACT_EVENTS.length > 0 && (
            <Chip
              label={`Event impact projection +${horizon}min`}
              icon={<MdElectricBolt size={11} />}
              size="small"
              sx={{ fontSize: 9, height: 18, bgcolor: 'rgba(249,115,22,0.15)', color: '#F97316', fontWeight: 700 }}
            />
          )}
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {([
              { color: '#22C55E', key: 'mobilityOps.freeFlow' },
              { color: '#EAB308', key: 'mobilityOps.moderate' },
              { color: '#F97316', key: 'mobilityOps.heavy' },
              { color: '#EF4444', key: 'mobilityOps.severe' },
            ] as { color: string; key: string }[]).map(({ color, key }) => (
              <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                <Box sx={{ width: 8, height: 3, borderRadius: 1, bgcolor: color }} />
                <Typography variant="caption" sx={{ fontSize: 8, color: 'text.secondary' }}>{t(key)}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
