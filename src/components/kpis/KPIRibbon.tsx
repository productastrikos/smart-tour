import React from 'react';
import { Box, Paper, Typography, Stack, Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  MdPeople, MdDirectionsWalk, MdAttachMoney, MdHotel,
  MdEco, MdSecurity, MdWarning, MdTrendingUp,
} from 'react-icons/md';
import { motion } from 'framer-motion';
import { useKPIs } from '../../hooks/useTourismData';
import { formatNumber, formatCurrency } from '../../utils/formatters';

interface KPIConfig {
  key: string;
  icon: React.ReactNode;
  color: string;
  format: (v: number) => string;
}

const CONFIGS: KPIConfig[] = [
  { key: 'visitorsToday', icon: <MdPeople />, color: '#00A86B', format: formatNumber },
  { key: 'activeVisitors', icon: <MdDirectionsWalk />, color: '#3B82F6', format: formatNumber },
  { key: 'revenue', icon: <MdAttachMoney />, color: '#F59E0B', format: formatCurrency },
  { key: 'hotelOccupancy', icon: <MdHotel />, color: '#8B5CF6', format: (v) => `${v}%` },
  { key: 'sustainabilityScore', icon: <MdEco />, color: '#10B981', format: (v) => `${v}` },
  { key: 'safetyIndex', icon: <MdSecurity />, color: '#06B6D4', format: (v) => `${v}` },
  { key: 'incidents', icon: <MdWarning />, color: '#EF4444', format: formatNumber },
  { key: 'forecastVisitors', icon: <MdTrendingUp />, color: '#F97316', format: formatNumber },
];

type KPIRecord = {
  visitorsToday: number;
  activeVisitors: number;
  revenue: number;
  hotelOccupancy: number;
  sustainabilityScore: number;
  safetyIndex: number;
  incidents: number;
  forecastVisitors: number;
  trend: Record<string, number>;
};

export default function KPIRibbon() {
  const { t } = useTranslation();
  const baseData = useKPIs() as KPIRecord | null;

  const getValue = (key: string): number =>
    baseData ? ((baseData as unknown as Record<string, number>)[key] ?? 0) : 0;

  const getTrend = (key: string): number => {
    if (!baseData) return 0;
    return baseData.trend[key] ?? 0;
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 1fr)',
        gap: 1,
        px: 2,
        pt: 1.5,
        pb: 0.5,
      }}
    >
      {CONFIGS.map(({ key, icon, color, format }, idx) => {
        const value = getValue(key);
        const trend = getTrend(key);
        const trendUp = trend >= 0;

        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Tooltip title={t(`kpi.${key}`)} arrow>
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'default',
                  transition: 'transform 0.15s',
                  '&:hover': { transform: 'translateY(-2px)' },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0, left: 0, right: 0,
                    height: 3,
                    bgcolor: color,
                    borderRadius: '2px 2px 0 0',
                  },
                }}
              >
                <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <Box sx={{ color, fontSize: 20 }}>{icon}</Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: key === 'incidents' ? (trendUp ? '#EF4444' : '#22C55E') : (trendUp ? '#22C55E' : '#EF4444'),
                      fontWeight: 700,
                      fontSize: 10,
                    }}
                  >
                    {trendUp ? '▲' : '▼'} {Math.abs(trend)}%
                  </Typography>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 800, fontSize: 18, mt: 0.5, lineHeight: 1 }}>
                  {format(value)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10, lineHeight: 1.2, display: 'block', mt: 0.5 }}>
                  {t(`kpi.${key}`)}
                </Typography>
              </Paper>
            </Tooltip>
          </motion.div>
        );
      })}
    </Box>
  );
}
