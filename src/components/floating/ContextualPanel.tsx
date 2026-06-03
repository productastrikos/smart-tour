import { Box, Typography, IconButton } from '@mui/material';
import { MdClose, MdPeople, MdAttachMoney, MdHotel, MdEco, MdWarning, MdStar, MdCheckCircle, MdError, MdInfo } from 'react-icons/md';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Attraction } from '../../types';
import { formatNumber } from '../../utils/formatters';

interface Props {
  attraction: Attraction | null;
  onClose: () => void;
}

const regionData: Record<string, { revenue: string; hotels: number; incidents: number; forecast: string; ecoScore: number }> = {
  'Pacific Coast':   { revenue: '$840K', hotels: 142, incidents: 2, forecast: '+18%', ecoScore: 88 },
  'North':           { revenue: '$620K', hotels: 98,  incidents: 1, forecast: '+24%', ecoScore: 86 },
  'Central Mountain':{ revenue: '$490K', hotels: 64,  incidents: 0, forecast: '+15%', ecoScore: 91 },
  'Caribbean':       { revenue: '$310K', hotels: 52,  incidents: 1, forecast: '+12%', ecoScore: 91 },
  'Osa Peninsula':   { revenue: '$280K', hotels: 38,  incidents: 1, forecast: '+20%', ecoScore: 95 },
  'Central Valley':  { revenue: '$720K', hotels: 186, incidents: 3, forecast: '+10%', ecoScore: 79 },
  'Guanacaste':      { revenue: '$910K', hotels: 224, incidents: 2, forecast: '+22%', ecoScore: 82 },
};

export default function ContextualPanel({ attraction, onClose }: Props) {
  const { t } = useTranslation();
  if (!attraction) return null;

  const rd = regionData[attraction.region] ?? regionData['Pacific Coast'];
  const utilColor = attraction.utilization > 90 ? '#EF4444' : attraction.utilization > 70 ? '#F97316' : '#22C55E';

  const stats = [
    { icon: <MdPeople size={12} />, label: t('visitor.title', 'Visitors'), value: `${formatNumber(attraction.currentVisitors)} / ${formatNumber(attraction.maxCapacity)}`, color: '#00A86B' },
    { icon: <MdAttachMoney size={12} />, label: t('analytics.revenue', 'Revenue Today'), value: rd.revenue, color: '#F59E0B' },
    { icon: <MdHotel size={12} />, label: t('transport.arrivals', 'Hotels'), value: `${rd.hotels}`, color: '#8B5CF6' },
    { icon: <MdEco size={12} />, label: t('sustainability.ecoScore', 'Eco Score'), value: `${rd.ecoScore}/100`, color: '#10B981' },
    { icon: <MdWarning size={12} />, label: t('alerts.title', 'Incidents'), value: `${rd.incidents}`, color: rd.incidents > 1 ? '#F97316' : '#22C55E' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 24, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.97 }}
      transition={{ duration: 0.22 }}
      style={{ position: 'absolute', top: 56, right: 174, zIndex: 960 }}
    >
      <Box className="glass-panel" sx={{ width: 230, overflow: 'hidden' }}>
        {/* Header */}
        <Box sx={{ px: 1.5, py: 1, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#F59E0B', lineHeight: 1.2 }}>
              {attraction.name}
            </Typography>
            <Typography sx={{ fontSize: 9, color: '#6B7280', mt: 0.25, display: 'flex', alignItems: 'center', gap: 0.4 }}>
              {attraction.region} · <MdStar size={11} color="#F59E0B" /> {attraction.rating}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ p: 0.25, color: '#6B7280', mt: -0.25 }}>
            <MdClose size={13} />
          </IconButton>
        </Box>

        {/* Capacity gauge */}
        <Box sx={{ px: 1.5, pt: 1, pb: 0.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
            <Typography sx={{ fontSize: 9, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5 }}>{t('contextual.capacity')}</Typography>
            <Typography sx={{ fontSize: 9, fontWeight: 800, color: utilColor }}>{attraction.utilization.toFixed(0)}%</Typography>
          </Box>
          <Box sx={{ height: 5, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${attraction.utilization}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{ height: '100%', background: utilColor, borderRadius: 3, boxShadow: `0 0 6px ${utilColor}88` }}
            />
          </Box>
          <Typography sx={{ fontSize: 9, color: utilColor, mt: 0.3, fontWeight: 600 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {attraction.utilization > 90
                ? <><MdError size={11} /> {t('contextual.full')}</>
                : attraction.utilization > 70
                ? <><MdInfo size={11} /> {t('contextual.busy')}</>
                : <><MdCheckCircle size={11} /> {t('contextual.open')}</>}
            </Box>
          </Typography>
        </Box>

        {/* Stats */}
        <Box sx={{ px: 1.25, pb: 1, display: 'flex', flexDirection: 'column', gap: 0.4 }}>
          {stats.map(({ icon, label, value, color }) => (
            <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, px: 0.75, py: 0.4, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.03)' }}>
              <Box sx={{ color, display: 'flex', flexShrink: 0 }}>{icon}</Box>
              <Typography sx={{ fontSize: 10, color: '#9CA3AF', flex: 1 }}>{label}</Typography>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color }}>{value}</Typography>
            </Box>
          ))}
        </Box>

        {/* Forecast tag */}
        <Box sx={{ px: 1.5, pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 0.75, py: 0.4, borderRadius: 1, bgcolor: 'rgba(0,168,107,0.1)', border: '1px solid rgba(0,168,107,0.2)' }}>
            <Typography sx={{ fontSize: 10, color: '#9CA3AF' }}>Next 7-day forecast:</Typography>
            <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#00A86B' }}>{rd.forecast} visitors</Typography>
          </Box>
        </Box>
      </Box>
    </motion.div>
  );
}
