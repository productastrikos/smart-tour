import { useState } from 'react';
import {
  Box, Paper, Typography, Chip, Divider,
  ToggleButtonGroup, ToggleButton,
} from '@mui/material';
import { MdVideocam, MdVideocamOff, MdWarning, MdPeople, MdDirectionsCar } from 'react-icons/md';
import { FaVideo, FaCamera } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import cctvData from '../../data/cctv.json';
import type { CCTVCamera } from '../../types';
import { useAutoTranslateBatch } from '../../hooks/useAutoTranslate';

const CAMERAS = cctvData.cameras as CCTVCamera[];

type CameraType = CCTVCamera['type'] | 'all';

function statusColor(status: string) {
  if (status === 'online')  return '#22C55E';
  if (status === 'warning') return '#EAB308';
  return '#EF4444';
}

function FeedCard({ camera, selected, onSelect }: { camera: CCTVCamera; selected: boolean; onSelect: () => void }) {
  const { t } = useTranslation();
  const sc = statusColor(camera.status);
  const occupancy = Math.min(camera.peopleCount / 2000, 1);
  const isHigh = camera.peopleCount > 1500;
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
        {/* Video feed area */}
        <Box sx={{
          height: 90, bgcolor: camera.status === 'offline' ? 'rgba(239,68,68,0.05)' : '#0A0E1A',
          position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
        }}>
          {camera.status === 'offline' ? (
            <Box sx={{ textAlign: 'center' }}>
              <MdVideocamOff size={22} color="#EF4444" />
              <Typography sx={{ fontSize: 9, color: '#EF4444', display: 'block', mt: 0.5 }}>{t('cctv.signalLost')}</Typography>
            </Box>
          ) : camera.embedUrl ? (
            <>
              <iframe
                src={camera.embedUrl}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }}
                allow="autoplay; encrypted-media; fullscreen; geolocation"
                referrerPolicy="no-referrer-when-downgrade"
                title={camera.name}
              />
              <Box sx={{ position: 'absolute', top: 5, left: 7, display: 'flex', alignItems: 'center', gap: 0.5, zIndex: 2 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: '#EF4444', boxShadow: '0 0 4px #EF4444' }} />
                <Typography sx={{ fontSize: 7, color: 'rgba(255,255,255,0.8)', fontFamily: 'monospace', textShadow: '0 1px 3px #000' }}>REC</Typography>
              </Box>
              <Box sx={{ position: 'absolute', top: 5, right: 7, zIndex: 2 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: sc, boxShadow: `0 0 4px ${sc}` }} />
              </Box>
              {camera.peopleCount > 0 && (
                <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, bgcolor: 'rgba(0,0,0,0.4)', zIndex: 2 }}>
                  <Box sx={{ height: '100%', width: `${Math.min(occupancy * 100, 100)}%`, bgcolor: isHigh ? '#F97316' : sc }} />
                </Box>
              )}
            </>
          ) : (
            <>
              <Box sx={{
                position: 'absolute', inset: 0, opacity: 0.04,
                backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.3) 2px,rgba(255,255,255,0.3) 3px)',
              }} />
              <Box sx={{ textAlign: 'center', zIndex: 1 }}>
                <FaCamera size={16} color={isHigh ? '#F97316' : sc} style={{ opacity: 0.6 }} />
                {camera.peopleCount > 0 && (
                  <Typography sx={{ fontSize: 9, color: isHigh ? '#F97316' : 'rgba(255,255,255,0.5)', display: 'block', mt: 0.25, fontFamily: 'monospace' }}>
                    {camera.peopleCount.toLocaleString()} {t('cctv.detected')}
                  </Typography>
                )}
              </Box>
              <Box sx={{ position: 'absolute', top: 5, left: 7, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: '#EF4444', boxShadow: '0 0 4px #EF4444' }} />
                <Typography sx={{ fontSize: 7, color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>REC</Typography>
              </Box>
              <Box sx={{ position: 'absolute', top: 5, right: 7 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: sc, boxShadow: `0 0 4px ${sc}` }} />
              </Box>
            </>
          )}
        </Box>
        {/* Camera info */}
        <Box sx={{ px: 1, py: 0.75 }}>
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <FaVideo size={14} color={sc} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: 12, display: 'block' }}>{labels.name}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>{labels.location}</Typography>
          </Box>
          <Chip
            label={t(statusTKey)}
            size="small"
            sx={{ height: 16, fontSize: 9, fontWeight: 800, bgcolor: `${sc}20`, color: sc, '& .MuiChip-label': { px: 0.75 } }}
          />
        </Box>

        <Divider sx={{ mb: 1, borderColor: 'rgba(255,255,255,0.06)' }} />

        {/* Live video embed */}
        {camera.status !== 'offline' && camera.embedUrl && (
          <Box sx={{ mb: 1, borderRadius: 1, overflow: 'hidden', position: 'relative', height: 160, bgcolor: '#000' }}>
            <iframe
              src={camera.embedUrl}
              style={{ width: '100%', height: '100%', border: 'none' }}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen; geolocation"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              title={`${t('common.live')} — ${camera.name}`}
            />
            <Box sx={{ position: 'absolute', top: 6, left: 8, display: 'flex', alignItems: 'center', gap: 0.5, pointerEvents: 'none' }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#EF4444', boxShadow: '0 0 5px #EF4444' }} />
              <Typography sx={{ fontSize: 8, color: '#fff', fontFamily: 'monospace', fontWeight: 700, textShadow: '0 1px 3px #000' }}>{t('common.live')}</Typography>
            </Box>
          </Box>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75, mb: 1 }}>
          {[
            { label: t('cctv.cameraId'), value: camera.id, color: 'text.primary' },
            { label: t('cctv.type'),     value: t(typeTKey, camera.type), color: sc },
            { label: t('cctv.lastUpdate'), value: camera.lastUpdate, color: 'text.primary' },
            { label: t('cctv.status'),   value: t(statusTKey), color: sc },
          ].map(({ label, value, color }) => (
            <Box key={label}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}>{label}</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 11, color }}>{value}</Typography>
            </Box>
          ))}
        </Box>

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

export default function CCTVPage() {
  const { t } = useTranslation();
  const [typeFilter, setTypeFilter] = useState<CameraType>('all');
  const [selectedId, setSelectedId] = useState<string>(CAMERAS[10].id);
  const [page, setPage] = useState(0);
  const GRID_SIZE = 6;

  const filtered = CAMERAS.filter(c => typeFilter === 'all' || c.type === typeFilter);
  const gridPage = filtered.slice(page * GRID_SIZE, (page + 1) * GRID_SIZE);
  const selectedCamera = CAMERAS.find(c => c.id === selectedId) ?? CAMERAS[0];

  const onlineCount  = CAMERAS.filter(c => c.status === 'online').length;
  const warningCount = CAMERAS.filter(c => c.status === 'warning').length;
  const offlineCount = CAMERAS.filter(c => c.status === 'offline').length;

  const filterLabels: Record<string, string> = {
    all:     t('cctv.filterAll',     'All'),
    traffic: t('cctv.type_traffic',  'Traffic'),
    tourism: t('cctv.type_tourism',  'Tourism'),
    airport: t('cctv.type_airport',  'Airport'),
    beach:   t('cctv.type_beach',    'Beach'),
    safety:  t('cctv.type_safety',   'Safety'),
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Header ───────────────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 1, gap: 2, flexShrink: 0 }}>
        <FaVideo size={18} color="#8B5CF6" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('cctv.title')}</Typography>
        <Chip label={`${onlineCount} ${t('cctv.online')}`}  size="small" sx={{ bgcolor: 'rgba(34,197,94,0.15)',  color: '#22C55E',  fontWeight: 700, fontSize: 10 }} />
        <Chip label={`${warningCount} ${t('cctv.warning')}`} size="small" sx={{ bgcolor: 'rgba(234,179,8,0.15)', color: '#EAB308', fontWeight: 700, fontSize: 10 }} />
        <Chip label={`${offlineCount} ${t('cctv.offline')}`} size="small" sx={{ bgcolor: 'rgba(239,68,68,0.15)', color: '#EF4444',  fontWeight: 700, fontSize: 10 }} />
      </Box>

      {/* ── Main content ─────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, pb: 1, overflow: 'hidden', minHeight: 0 }}>

        {/* Map */}
        <Box sx={{ flex: 1, borderRadius: 2, overflow: 'hidden' }}>
          <MapEngine height="100%" pageMode="cctv" />
        </Box>

        {/* Right panel */}
        <Box sx={{ width: 380, display: 'flex', flexDirection: 'column', gap: 1, overflow: 'hidden' }}>

          {/* Camera type filter */}
          <ToggleButtonGroup
            value={typeFilter} exclusive
            onChange={(_, v) => { if (v) { setTypeFilter(v as CameraType); setPage(0); } }}
            size="small" sx={{ flexShrink: 0 }}
          >
            {(['all', 'traffic', 'tourism', 'airport', 'beach', 'safety'] as CameraType[]).map(type => (
              <ToggleButton key={type} value={type} sx={{
                flex: 1, py: 0.25, fontSize: 9, fontWeight: 700, textTransform: 'capitalize',
                '&.Mui-selected': { bgcolor: 'rgba(139,92,246,0.15)', color: '#8B5CF6' },
              }}>
                {filterLabels[type]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {/* Video wall grid */}
          <Paper elevation={0} sx={{ p: 1, borderRadius: 1.5, flexShrink: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <MdVideocam size={12} color="#8B5CF6" />
                <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary' }}>
                  {t('cctv.videoWall')} — {filtered.length} {t('cctv.cameras', 'cameras')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 0.25 }}>
                <Typography
                  variant="caption"
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  sx={{ fontSize: 10, color: page > 0 ? '#8B5CF6' : 'text.secondary', cursor: 'pointer', px: 0.5 }}
                >◀</Typography>
                <Typography variant="caption" sx={{ fontSize: 10, color: 'text.secondary' }}>
                  {page + 1}/{Math.ceil(filtered.length / GRID_SIZE)}
                </Typography>
                <Typography
                  variant="caption"
                  onClick={() => setPage(p => Math.min(Math.ceil(filtered.length / GRID_SIZE) - 1, p + 1))}
                  sx={{ fontSize: 10, color: page < Math.ceil(filtered.length / GRID_SIZE) - 1 ? '#8B5CF6' : 'text.secondary', cursor: 'pointer', px: 0.5 }}
                >▶</Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0.75 }}>
              {gridPage.map(cam => (
                <FeedCard
                  key={cam.id}
                  camera={cam}
                  selected={selectedId === cam.id}
                  onSelect={() => setSelectedId(cam.id)}
                />
              ))}
            </Box>
          </Paper>

          {/* Camera list */}
          <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', display: 'block', mb: 0.75 }}>
              {t('cctv.allCameras')}
            </Typography>
            {filtered.map(cam => {
              const sc = statusColor(cam.status);
              return (
                <Paper
                  key={cam.id}
                  elevation={0}
                  onClick={() => setSelectedId(cam.id)}
                  sx={{
                    px: 1, py: 0.6, mb: 0.5, borderRadius: 1.5, cursor: 'pointer',
                    border: selectedId === cam.id ? `1px solid ${sc}50` : '1px solid rgba(255,255,255,0.06)',
                    bgcolor: selectedId === cam.id ? `${sc}08` : 'rgba(255,255,255,0.02)',
                    transition: 'all 0.12s',
                    '&:hover': { bgcolor: 'rgba(139,92,246,0.06)' },
                    display: 'flex', alignItems: 'center', gap: 1,
                  }}
                >
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: sc, boxShadow: `0 0 4px ${sc}`, flexShrink: 0 }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, fontSize: 10 }} noWrap>{cam.name}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 9, display: 'block' }} noWrap>
                      {cam.id} · {t(`cctv.type_${cam.type}`, cam.type)}
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ fontSize: 9, color: cam.peopleCount > 1000 ? '#F97316' : 'text.secondary', fontFamily: 'monospace', flexShrink: 0 }}>
                    {cam.peopleCount > 0 ? `${cam.peopleCount.toLocaleString()}p` : cam.vehicleCount > 0 ? `${cam.vehicleCount}v` : '—'}
                  </Typography>
                </Paper>
              );
            })}
          </Box>

          {/* Selected camera detail */}
          <Box sx={{ flexShrink: 0 }}>
            <CameraDetailPanel camera={selectedCamera} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
