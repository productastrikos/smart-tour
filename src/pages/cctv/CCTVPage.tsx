import { useState, useEffect, useRef, type ReactElement } from 'react';
import {
  Box, Paper, Typography, Chip, Divider,
  ToggleButtonGroup, ToggleButton,
} from '@mui/material';
import {
  MdVideocam, MdVideocamOff, MdWarning, MdPeople, MdDirectionsCar,
  MdFlight, MdBeachAccess, MdPhotoCamera, MdSecurity,
} from 'react-icons/md';
import { FaVideo } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import cctvData from '../../data/cctv.json';
import type { CCTVCamera } from '../../types';
import { useAutoTranslateBatch } from '../../hooks/useAutoTranslate';

const CAMERAS = cctvData.cameras as CCTVCamera[];
type CameraType = CCTVCamera['type'] | 'all';

// ── Per-type visual palette ───────────────────────────────────────────────────
const TYPE_STYLE: Record<string, { tint: string; label: string; icon: ReactElement }> = {
  traffic:  { tint: 'rgba(234,179,8,0.08)',   label: 'TRAFFIC CAM',  icon: <MdDirectionsCar size={9} /> },
  airport:  { tint: 'rgba(139,92,246,0.10)',  label: 'AIRPORT CAM',  icon: <MdFlight size={9} /> },
  beach:    { tint: 'rgba(6,182,212,0.08)',   label: 'BEACH CAM',    icon: <MdBeachAccess size={9} /> },
  tourism:  { tint: 'rgba(34,197,94,0.08)',   label: 'TOURISM CAM',  icon: <MdPhotoCamera size={9} /> },
  safety:   { tint: 'rgba(239,68,68,0.08)',   label: 'SAFETY CAM',   icon: <MdSecurity size={9} /> },
};
const TYPE_COLOR: Record<string, string> = {
  traffic: '#EAB308', airport: '#8B5CF6', beach: '#06B6D4',
  tourism: '#22C55E', safety: '#EF4444',
};

function statusColor(status: string) {
  if (status === 'online')  return '#22C55E';
  if (status === 'warning') return '#EAB308';
  return '#EF4444';
}

// Seeded pseudo-random using camera id for stable layout
function seeded(id: string, n: number) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) & 0xffff;
  return ((h * n * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
}

// ── Animated live clock ───────────────────────────────────────────────────────
function useClock() {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString('en-GB', { hour12: false }));
  useEffect(() => {
    const id = setInterval(() => setTime(new Date().toLocaleTimeString('en-GB', { hour12: false })), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

// ── Detection boxes (type-matched animated overlays) ─────────────────────────
function DetectionBoxes({ camera, small }: { camera: CCTVCamera; small: boolean }) {
  const tc = TYPE_COLOR[camera.type] ?? '#22C55E';
  const count = small ? 2 : 4;
  const boxes = Array.from({ length: count }, (_, i) => ({
    x: 8 + seeded(camera.id, i + 1) * 60,
    y: 10 + seeded(camera.id, i + 10) * 50,
    w: small ? 18 + seeded(camera.id, i + 5) * 20 : 40 + seeded(camera.id, i + 5) * 40,
    h: small ? 14 + seeded(camera.id, i + 8) * 16 : 30 + seeded(camera.id, i + 8) * 32,
    label: camera.type === 'traffic'
      ? `V${Math.floor(seeded(camera.id, i + 20) * 80) + 20}km/h`
      : camera.type === 'airport'
      ? `FLT-${Math.floor(seeded(camera.id, i + 20) * 900) + 100}`
      : camera.type === 'beach'
      ? `${Math.floor(seeded(camera.id, i + 20) * 40) + 5}°C`
      : `ID-${Math.floor(seeded(camera.id, i + 20) * 999) + 100}`,
  }));

  return (
    <>
      {boxes.map((b, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          left: `${b.x}%`, top: `${b.y}%`,
          width: `${b.w}%`, height: `${b.h}%`,
          border: `1px solid ${tc}80`,
          pointerEvents: 'none', zIndex: 4,
        }}>
          {/* Corner marks */}
          {[
            { top: -1, left: -1, borderTop: `2px solid ${tc}`, borderLeft: `2px solid ${tc}` },
            { top: -1, right: -1, borderTop: `2px solid ${tc}`, borderRight: `2px solid ${tc}` },
            { bottom: -1, left: -1, borderBottom: `2px solid ${tc}`, borderLeft: `2px solid ${tc}` },
            { bottom: -1, right: -1, borderBottom: `2px solid ${tc}`, borderRight: `2px solid ${tc}` },
          ].map((sx, j) => (
            <Box key={j} sx={{ position: 'absolute', width: small ? 4 : 8, height: small ? 4 : 8, ...sx }} />
          ))}
          {!small && (
            <Typography sx={{
              position: 'absolute', top: -12, left: 0,
              fontSize: 7, color: tc, fontFamily: 'monospace', fontWeight: 700,
              textShadow: '0 0 4px #000', whiteSpace: 'nowrap',
            }}>{b.label}</Typography>
          )}
        </Box>
      ))}
    </>
  );
}

// ── Core CCTV feed visual ─────────────────────────────────────────────────────
function CCTVFeed({ camera, height, showOverlay = true }: { camera: CCTVCamera; height: number; showOverlay?: boolean }) {
  const clock = useClock();
  const sc = statusColor(camera.status);
  const ts = TYPE_STYLE[camera.type] ?? TYPE_STYLE.safety;
  const tc = TYPE_COLOR[camera.type] ?? sc;
  const isOffline = camera.status === 'offline';
  const small = height < 120;
  const date = new Date().toLocaleDateString('en-GB');
  const coordLat = camera.lat.toFixed(4);
  const coordLng = camera.lng.toFixed(4);

  // Animated scan line ref
  const scanRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [scanY, setScanY] = useState(0);
  useEffect(() => {
    if (isOffline) return;
    scanRef.current = setInterval(() => setScanY(y => (y + 1) % 100), 30);
    return () => { if (scanRef.current) clearInterval(scanRef.current); };
  }, [isOffline]);

  if (isOffline) {
    return (
      <Box sx={{
        height, bgcolor: 'rgba(239,68,68,0.05)', display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0.5,
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Static noise */}
        <Box sx={{
          position: 'absolute', inset: 0, opacity: 0.06,
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          backgroundSize: 'cover',
        }} />
        <MdVideocamOff size={small ? 18 : 28} color="#EF4444" />
        <Typography sx={{ fontSize: small ? 7 : 9, color: '#EF4444', fontFamily: 'monospace', fontWeight: 700 }}>
          NO SIGNAL
        </Typography>
        {!small && (
          <Typography sx={{ fontSize: 8, color: 'rgba(239,68,68,0.5)', fontFamily: 'monospace' }}>
            {camera.id} · {camera.lastUpdate}
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{
      height, position: 'relative', overflow: 'hidden',
      bgcolor: '#050A14',
      background: `radial-gradient(ellipse at 50% 80%, ${tc}12 0%, #050A14 70%)`,
    }}>
      {/* Type-specific background tint */}
      <Box sx={{ position: 'absolute', inset: 0, bgcolor: ts.tint, zIndex: 0 }} />

      {/* Scan lines (horizontal CRT lines) */}
      <Box sx={{
        position: 'absolute', inset: 0, zIndex: 1, opacity: 0.07, pointerEvents: 'none',
        backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.3) 2px,rgba(255,255,255,0.3) 3px)',
      }} />

      {/* Moving scan sweep */}
      <Box sx={{
        position: 'absolute', left: 0, right: 0, zIndex: 2, pointerEvents: 'none',
        top: `${scanY}%`, height: '3%',
        background: `linear-gradient(180deg, transparent, ${tc}18, transparent)`,
      }} />

      {/* Vignette */}
      <Box sx={{
        position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)',
      }} />

      {/* Detection boxes */}
      {!isOffline && camera.status !== 'offline' && (
        <DetectionBoxes camera={camera} small={small} />
      )}

      {/* ── Top-left: REC + type label ── */}
      <Box sx={{
        position: 'absolute', top: 5, left: 6, zIndex: 8,
        display: 'flex', alignItems: 'center', gap: 0.6,
      }}>
        {/* Blinking REC dot */}
        <Box component={motion.div}
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          sx={{ width: small ? 4 : 6, height: small ? 4 : 6, borderRadius: '50%', bgcolor: '#EF4444', boxShadow: '0 0 4px #EF4444' }}
        />
        {showOverlay && (
          <Typography sx={{ fontSize: small ? 6 : 8, color: '#EF4444', fontFamily: 'monospace', fontWeight: 700, letterSpacing: 0.5 }}>
            REC
          </Typography>
        )}
        {!small && showOverlay && (
          <Box sx={{ ml: 0.5, px: 0.5, py: 0.1, borderRadius: 0.5, bgcolor: `${tc}20`, border: `1px solid ${tc}40` }}>
            <Typography sx={{ fontSize: 7, color: tc, fontFamily: 'monospace', fontWeight: 700 }}>
              {ts.icon} {ts.label}
            </Typography>
          </Box>
        )}
      </Box>

      {/* ── Top-right: status dot ── */}
      <Box sx={{ position: 'absolute', top: 5, right: 6, zIndex: 8 }}>
        <Box sx={{ width: small ? 4 : 6, height: small ? 4 : 6, borderRadius: '50%', bgcolor: sc, boxShadow: `0 0 5px ${sc}` }} />
      </Box>

      {/* ── Bottom-left: cam ID + coords ── */}
      {showOverlay && (
        <Box sx={{ position: 'absolute', bottom: small ? 3 : 6, left: 6, zIndex: 8 }}>
          <Typography sx={{ fontSize: small ? 6 : 8, color: 'rgba(255,255,255,0.7)', fontFamily: 'monospace', lineHeight: 1.3 }}>
            {camera.id}
          </Typography>
          {!small && (
            <Typography sx={{ fontSize: 6.5, color: `${tc}BB`, fontFamily: 'monospace', lineHeight: 1.2 }}>
              {coordLat}N {Math.abs(parseFloat(coordLng)).toFixed(4)}W
            </Typography>
          )}
        </Box>
      )}

      {/* ── Bottom-right: timestamp ── */}
      {showOverlay && (
        <Box sx={{ position: 'absolute', bottom: small ? 3 : 6, right: 6, zIndex: 8, textAlign: 'right' }}>
          <Typography sx={{ fontSize: small ? 6 : 8, color: 'rgba(255,255,255,0.7)', fontFamily: 'monospace', lineHeight: 1.3 }}>
            {clock}
          </Typography>
          {!small && (
            <Typography sx={{ fontSize: 6.5, color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace', lineHeight: 1.2 }}>
              {date}
            </Typography>
          )}
        </Box>
      )}

      {/* ── Centre: count readout (for cameras with data) ── */}
      {!small && (camera.peopleCount > 0 || camera.vehicleCount > 0) && (
        <Box sx={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 7, textAlign: 'center', pointerEvents: 'none',
        }}>
          {camera.peopleCount > 0 && (
            <Typography sx={{
              fontSize: 11, color: `${tc}CC`, fontFamily: 'monospace', fontWeight: 700,
              textShadow: `0 0 8px ${tc}80`,
            }}>
              {camera.type === 'traffic' || camera.vehicleCount > 0
                ? `${camera.vehicleCount} VEH`
                : `${camera.peopleCount.toLocaleString()} DET`}
            </Typography>
          )}
        </Box>
      )}

      {/* ── Crowd density bar (bottom) ── */}
      {camera.peopleCount > 0 && (
        <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: small ? 2 : 3, bgcolor: 'rgba(0,0,0,0.5)', zIndex: 8 }}>
          <Box sx={{
            height: '100%',
            width: `${Math.min((camera.peopleCount / 2000) * 100, 100)}%`,
            bgcolor: camera.peopleCount > 1500 ? '#F97316' : tc,
          }} />
        </Box>
      )}
      {camera.vehicleCount > 0 && camera.peopleCount === 0 && (
        <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: small ? 2 : 3, bgcolor: 'rgba(0,0,0,0.5)', zIndex: 8 }}>
          <Box sx={{
            height: '100%',
            width: `${Math.min((camera.vehicleCount / 600) * 100, 100)}%`,
            bgcolor: camera.vehicleCount > 400 ? '#F97316' : tc,
          }} />
        </Box>
      )}
    </Box>
  );
}

// ── Feed card (grid thumbnail) ────────────────────────────────────────────────
function FeedCard({ camera, selected, onSelect }: { camera: CCTVCamera; selected: boolean; onSelect: () => void }) {
  const sc = statusColor(camera.status);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Paper
        elevation={0}
        onClick={onSelect}
        sx={{
          p: 0, borderRadius: 1.5, cursor: 'pointer', overflow: 'hidden',
          border: selected ? `1.5px solid ${sc}` : '1px solid rgba(255,255,255,0.07)',
          bgcolor: 'rgba(10,14,26,0.9)',
          transition: 'all 0.15s',
          '&:hover': { border: `1px solid ${sc}80` },
        }}
      >
        <CCTVFeed camera={camera} height={88} showOverlay />
        <Box sx={{ px: 1, py: 0.6 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, display: 'block' }} noWrap>
            {camera.name}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9 }} noWrap>
            {camera.id} · {camera.lastUpdate}
          </Typography>
        </Box>
      </Paper>
    </motion.div>
  );
}

// ── Selected camera detail panel ──────────────────────────────────────────────
function CameraDetailPanel({ camera }: { camera: CCTVCamera }) {
  const { t } = useTranslation();
  const sc = statusColor(camera.status);
  const crowdRisk = camera.peopleCount > 2000 ? 'critical' : camera.peopleCount > 1000 ? 'high' : camera.peopleCount > 500 ? 'medium' : 'low';
  const riskColor = crowdRisk === 'critical' ? '#EF4444' : crowdRisk === 'high' ? '#F97316' : crowdRisk === 'medium' ? '#EAB308' : '#22C55E';
  const labels = useAutoTranslateBatch({ name: camera.name, location: camera.location });
  const statusTKey = camera.status === 'online' ? 'cctv.online' : camera.status === 'warning' ? 'cctv.warning' : 'cctv.offline';
  const typeTKey = `cctv.type_${camera.type}` as const;

  return (
    <motion.div key={camera.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 1.5, border: `1px solid ${sc}30`, bgcolor: `${sc}08` }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <FaVideo size={14} color={sc} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: 12, display: 'block' }}>{labels.name}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>{labels.location}</Typography>
          </Box>
          <Chip label={t(statusTKey)} size="small"
            sx={{ height: 16, fontSize: 9, fontWeight: 800, bgcolor: `${sc}20`, color: sc, '& .MuiChip-label': { px: 0.75 } }}
          />
        </Box>

        <Divider sx={{ mb: 1, borderColor: 'rgba(255,255,255,0.06)' }} />

        {/* Large CCTV feed */}
        <Box sx={{ mb: 1, borderRadius: 1.5, overflow: 'hidden', border: `1px solid ${sc}25` }}>
          <AnimatePresence mode="wait">
            <motion.div key={camera.id}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <CCTVFeed camera={camera} height={160} showOverlay />
            </motion.div>
          </AnimatePresence>
        </Box>

        {/* Meta grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75, mb: 1 }}>
          {[
            { label: t('cctv.cameraId'),   value: camera.id,              color: 'text.primary' },
            { label: t('cctv.type'),        value: t(typeTKey, camera.type), color: sc },
            { label: t('cctv.lastUpdate'),  value: camera.lastUpdate,      color: 'text.primary' },
            { label: t('cctv.status'),      value: t(statusTKey),          color: sc },
          ].map(({ label, value, color }) => (
            <Box key={label}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}>{label}</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 11, color }}>{value}</Typography>
            </Box>
          ))}
        </Box>

        {/* Count boxes */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75, mb: 1 }}>
          <Box sx={{ p: 0.75, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
              <MdPeople size={11} color="#9CA3AF" />
              <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{t('cctv.peopleCount')}</Typography>
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: 20, color: camera.peopleCount > 1500 ? '#F97316' : 'text.primary' }}>
              {camera.peopleCount.toLocaleString()}
            </Typography>
          </Box>
          <Box sx={{ p: 0.75, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
              <MdDirectionsCar size={11} color="#9CA3AF" />
              <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary' }}>{t('cctv.vehicleCount')}</Typography>
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: 20, color: camera.vehicleCount > 400 ? '#F97316' : 'text.primary' }}>
              {camera.vehicleCount.toLocaleString()}
            </Typography>
          </Box>
        </Box>

        {/* Crowd risk */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 0.75, borderRadius: 1, bgcolor: `${riskColor}10`, border: `1px solid ${riskColor}30` }}>
          {crowdRisk !== 'low' && <MdWarning size={12} color={riskColor} />}
          <Typography variant="caption" sx={{ fontSize: 10, color: riskColor, fontWeight: 700 }}>
            {t('cctv.crowdRisk')}: {t(`cctv.risk_${crowdRisk}`, crowdRisk).toUpperCase()}
          </Typography>
        </Box>
      </Paper>
    </motion.div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function CCTVPage() {
  const { t } = useTranslation();
  const [typeFilter, setTypeFilter] = useState<CameraType>('all');
  const [selectedId, setSelectedId] = useState<string>(CAMERAS[10].id);
  const [page, setPage] = useState(0);
  const GRID_SIZE = 6;

  const filtered    = CAMERAS.filter(c => typeFilter === 'all' || c.type === typeFilter);
  const gridPage    = filtered.slice(page * GRID_SIZE, (page + 1) * GRID_SIZE);
  const selectedCam = CAMERAS.find(c => c.id === selectedId) ?? CAMERAS[0];

  const onlineCount  = CAMERAS.filter(c => c.status === 'online').length;
  const warningCount = CAMERAS.filter(c => c.status === 'warning').length;
  const offlineCount = CAMERAS.filter(c => c.status === 'offline').length;

  const filterLabels: Record<string, string> = {
    all:     t('cctv.filterAll',    'All'),
    traffic: t('cctv.type_traffic', 'Traffic'),
    tourism: t('cctv.type_tourism', 'Tourism'),
    airport: t('cctv.type_airport', 'Airport'),
    beach:   t('cctv.type_beach',   'Beach'),
    safety:  t('cctv.type_safety',  'Safety'),
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 1, gap: 2, flexShrink: 0 }}>
        <FaVideo size={18} color="#8B5CF6" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('cctv.title')}</Typography>
        <Chip label={`${onlineCount} ${t('cctv.online')}`}   size="small" sx={{ bgcolor: 'rgba(34,197,94,0.15)',  color: '#22C55E',  fontWeight: 700, fontSize: 10 }} />
        <Chip label={`${warningCount} ${t('cctv.warning')}`} size="small" sx={{ bgcolor: 'rgba(234,179,8,0.15)', color: '#EAB308', fontWeight: 700, fontSize: 10 }} />
        <Chip label={`${offlineCount} ${t('cctv.offline')}`} size="small" sx={{ bgcolor: 'rgba(239,68,68,0.15)', color: '#EF4444',  fontWeight: 700, fontSize: 10 }} />
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, pb: 1, overflow: 'hidden', minHeight: 0 }}>

        {/* Map */}
        <Box sx={{ flex: 1, borderRadius: 2, overflow: 'hidden' }}>
          <MapEngine height="100%" pageMode="cctv" />
        </Box>

        {/* Right panel */}
        <Box sx={{ width: 380, display: 'flex', flexDirection: 'column', gap: 1, overflow: 'hidden' }}>

          {/* Type filter */}
          <ToggleButtonGroup
            value={typeFilter} exclusive
            onChange={(_, v) => { if (v) { setTypeFilter(v as CameraType); setPage(0); } }}
            size="small" sx={{ flexShrink: 0 }}
          >
            {(['all','traffic','tourism','airport','beach','safety'] as CameraType[]).map(type => (
              <ToggleButton key={type} value={type} sx={{
                flex: 1, py: 0.25, fontSize: 9, fontWeight: 700, textTransform: 'capitalize',
                '&.Mui-selected': { bgcolor: 'rgba(139,92,246,0.15)', color: '#8B5CF6' },
              }}>
                {filterLabels[type]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {/* Video wall */}
          <Paper elevation={0} sx={{ p: 1, borderRadius: 1.5, flexShrink: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <MdVideocam size={12} color="#8B5CF6" />
                <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary' }}>
                  {t('cctv.videoWall')} — {filtered.length} {t('cctv.cameras','cameras')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 0.25 }}>
                <Typography variant="caption"
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  sx={{ fontSize: 10, color: page > 0 ? '#8B5CF6' : 'text.secondary', cursor: 'pointer', px: 0.5 }}
                >◀</Typography>
                <Typography variant="caption" sx={{ fontSize: 10, color: 'text.secondary' }}>
                  {page + 1}/{Math.ceil(filtered.length / GRID_SIZE)}
                </Typography>
                <Typography variant="caption"
                  onClick={() => setPage(p => Math.min(Math.ceil(filtered.length / GRID_SIZE) - 1, p + 1))}
                  sx={{ fontSize: 10, color: page < Math.ceil(filtered.length / GRID_SIZE) - 1 ? '#8B5CF6' : 'text.secondary', cursor: 'pointer', px: 0.5 }}
                >▶</Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0.75 }}>
              {gridPage.map(cam => (
                <FeedCard key={cam.id} camera={cam} selected={selectedId === cam.id} onSelect={() => setSelectedId(cam.id)} />
              ))}
            </Box>
          </Paper>

          {/* Camera list */}
          <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', display: 'block', mb: 0.75 }}>
              {t('cctv.allCameras')}
            </Typography>
            {filtered.map(cam => {
              const sc2 = statusColor(cam.status);
              const tc2 = TYPE_COLOR[cam.type] ?? sc2;
              return (
                <Paper key={cam.id} elevation={0} onClick={() => setSelectedId(cam.id)}
                  sx={{
                    px: 1, py: 0.5, mb: 0.5, borderRadius: 1.5, cursor: 'pointer',
                    border: selectedId === cam.id ? `1px solid ${sc2}50` : '1px solid rgba(255,255,255,0.06)',
                    bgcolor: selectedId === cam.id ? `${sc2}08` : 'rgba(255,255,255,0.02)',
                    transition: 'all 0.12s',
                    '&:hover': { bgcolor: 'rgba(139,92,246,0.06)' },
                    display: 'flex', alignItems: 'center', gap: 1,
                  }}
                >
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: sc2, boxShadow: `0 0 4px ${sc2}`, flexShrink: 0 }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, fontSize: 10 }} noWrap>{cam.name}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9, display: 'block' }} noWrap>
                      {cam.id} · <span style={{ color: tc2 }}>{t(`cctv.type_${cam.type}`, cam.type)}</span>
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ fontSize: 9, color: cam.peopleCount > 1000 ? '#F97316' : 'text.secondary', fontFamily: 'monospace', flexShrink: 0 }}>
                    {cam.peopleCount > 0 ? `${cam.peopleCount.toLocaleString()}p` : cam.vehicleCount > 0 ? `${cam.vehicleCount}v` : '—'}
                  </Typography>
                </Paper>
              );
            })}
          </Box>

          {/* Detail */}
          <Box sx={{ flexShrink: 0 }}>
            <CameraDetailPanel camera={selectedCam} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
