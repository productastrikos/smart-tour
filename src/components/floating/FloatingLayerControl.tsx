import { useState } from 'react';
import { Box, Typography, IconButton, Tooltip, Checkbox } from '@mui/material';
import { FiLayers, FiX } from 'react-icons/fi';
import {
  MdThermostat, MdArrowForward, MdStar,
  MdFlight, MdAir,
} from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useMapStore } from '../../store/mapStore';
import type { MapLayer, BaseMap } from '../../types';

const LAYERS: { key: MapLayer; labelKey: string; color: string; icon: React.ReactElement }[] = [
  { key: 'touristDensity',  labelKey: 'map.touristDensity',  color: '#00A86B', icon: <MdThermostat size={12} /> },
  { key: 'touristFlow',     labelKey: 'map.touristFlow',      color: '#3B82F6', icon: <MdArrowForward size={12} /> },
  { key: 'attractions',     labelKey: 'map.attractions',      color: '#F59E0B', icon: <MdStar size={12} /> },
  { key: 'transportation',  labelKey: 'map.transportation',   color: '#8B5CF6', icon: <MdFlight size={12} /> },
  { key: 'carbonFootprint', labelKey: 'map.carbonFootprint',  color: '#10B981', icon: <MdAir size={12} /> },
];

const BASE_MAPS: { key: BaseMap; labelKey: string }[] = [
  { key: 'dark',      labelKey: 'map.dark'      },
  { key: 'light',     labelKey: 'map.light'     },
  { key: 'street',    labelKey: 'map.street'    },
  { key: 'satellite', labelKey: 'map.satellite' },
];

export default function FloatingLayerControl() {
  const [open, setOpen] = useState(false);
  const { activeLayers, toggleLayer, baseMap, setBaseMap } = useMapStore();
  const { t } = useTranslation();

  return (
    <Box sx={{ position: 'absolute', top: 52, left: 72, zIndex: 950 }}>
      <Tooltip title={open ? t('map.layers', 'Map Layers') : t('map.layers', 'Map Layers')} placement="right">
        <IconButton
          onClick={() => setOpen((v) => !v)}
          size="small"
          className="glass-panel"
          sx={{
            width: 36, height: 36,
            color: open ? '#00A86B' : '#9CA3AF',
            '&:hover': { color: '#00A86B' },
          }}
        >
          <FiLayers size={17} />
        </IconButton>
      </Tooltip>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: -12, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -12, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <Box className="glass-panel" sx={{ mt: 1, width: 210, overflow: 'hidden' }}>
              <Box sx={{ px: 1.5, py: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1 }}>
                  {t('map.layers', 'Map Layers')}
                </Typography>
                <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: '#6B7280', p: 0.25 }}>
                  <FiX size={13} />
                </IconButton>
              </Box>

              <Box sx={{ px: 1, py: 0.75 }}>
                {/* Base map selector */}
                <Typography sx={{ fontSize: 9, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, px: 0.5, mb: 0.5 }}>
                  {t('map.baseMap', 'Base Map')}
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                  {BASE_MAPS.map((b) => (
                    <Box
                      key={b.key}
                      onClick={() => setBaseMap(b.key)}
                      sx={{
                        px: 0.75, py: 0.3, borderRadius: 1, cursor: 'pointer', fontSize: 10, fontWeight: 600,
                        bgcolor: baseMap === b.key ? 'rgba(0,168,107,0.2)' : 'rgba(255,255,255,0.04)',
                        color: baseMap === b.key ? '#00A86B' : '#9CA3AF',
                        border: `1px solid ${baseMap === b.key ? 'rgba(0,168,107,0.4)' : 'transparent'}`,
                        transition: 'all 0.15s',
                      }}
                    >
                      {t(b.labelKey, b.key)}
                    </Box>
                  ))}
                </Box>

                {/* Layer toggles */}
                <Typography sx={{ fontSize: 9, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, px: 0.5, mb: 0.25 }}>
                  {t('common.layers', 'Layers')}
                </Typography>
                {LAYERS.map(({ key, labelKey, color, icon }) => {
                  const active = activeLayers.includes(key);
                  const label = t(labelKey, key);
                  return (
                    <Box
                      key={key}
                      onClick={() => toggleLayer(key)}
                      sx={{
                        display: 'flex', alignItems: 'center', gap: 0.75, px: 0.5, py: 0.3, borderRadius: 1,
                        cursor: 'pointer', transition: 'background 0.12s',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' },
                      }}
                    >
                      <Box sx={{
                        width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                        bgcolor: active ? color : 'rgba(255,255,255,0.15)',
                        boxShadow: active ? `0 0 6px ${color}` : 'none',
                        transition: 'all 0.15s',
                      }} />
                      <Box sx={{ display: 'flex', color: active ? color : '#6B7280', mr: 0.25 }}>{icon}</Box>
                      <Typography sx={{ fontSize: 11, color: active ? '#E5E7EB' : '#6B7280', flex: 1, fontWeight: active ? 600 : 400 }}>
                        {label}
                      </Typography>
                      <Checkbox
                        checked={active}
                        size="small"
                        sx={{ p: 0, color, '&.Mui-checked': { color }, transform: 'scale(0.7)' }}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
