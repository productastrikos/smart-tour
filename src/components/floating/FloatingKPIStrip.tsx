import React, { useEffect, useState } from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import {
  MdPeople, MdDirectionsWalk, MdAttachMoney, MdHotel,
  MdEco, MdSecurity, MdWarning, MdTrendingUp,
} from 'react-icons/md';
import { useTranslation } from 'react-i18next';
import { useKPIs } from '../../hooks/useTourismData';
import { formatNumber, formatCurrency } from '../../utils/formatters';

// labelKey references keys in the 'kpi' namespace of both locale files
const KPI_DEFS = [
  { key: 'visitorsToday',       labelKey: 'kpi.visitorsToday',       icon: <MdPeople size={14} />,        color: '#00A86B', format: formatNumber   },
  { key: 'activeVisitors',      labelKey: 'kpi.activeVisitors',      icon: <MdDirectionsWalk size={14} />, color: '#3B82F6', format: formatNumber   },
  { key: 'revenue',             labelKey: 'kpi.revenue',             icon: <MdAttachMoney size={14} />,   color: '#F59E0B', format: formatCurrency  },
  { key: 'hotelOccupancy',      labelKey: 'kpi.hotelOccupancy',      icon: <MdHotel size={14} />,         color: '#8B5CF6', format: (v: number) => `${v}%`    },
  { key: 'sustainabilityScore', labelKey: 'kpi.sustainabilityScore', icon: <MdEco size={14} />,           color: '#10B981', format: (v: number) => `${v}`      },
  { key: 'safetyIndex',         labelKey: 'kpi.safetyIndex',         icon: <MdSecurity size={14} />,      color: '#06B6D4', format: (v: number) => `${v}`      },
  { key: 'incidents',           labelKey: 'kpi.incidents',           icon: <MdWarning size={14} />,       color: '#EF4444', format: formatNumber   },
  { key: 'forecastVisitors',    labelKey: 'kpi.forecastVisitors',    icon: <MdTrendingUp size={14} />,    color: '#F97316', format: formatNumber   },
];

type KPIData = {
  visitorsToday: number; activeVisitors: number; revenue: number; hotelOccupancy: number;
  sustainabilityScore: number; safetyIndex: number; incidents: number; forecastVisitors: number;
  trend: Record<string, number>;
};

function AnimatedNumber({ value, format }: { value: number; format: (v: number) => string }) {
  const [displayed, setDisplayed] = useState(value);
  useEffect(() => {
    const steps = 20;
    let step = 0;
    const from = displayed;
    const diff = value - from;
    const id = setInterval(() => {
      step++;
      setDisplayed(Math.round(from + diff * (step / steps)));
      if (step >= steps) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [value]);
  return <>{format(displayed)}</>;
}

export default function FloatingKPIStrip() {
  const raw = useKPIs() as KPIData | null;
  const { t } = useTranslation();

  const getValue = (key: string): number =>
    raw ? ((raw as unknown as Record<string, number>)[key] ?? 0) : 0;

  return (
    <Box
      className="glass-dark"
      sx={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 900,
        display: 'flex', alignItems: 'center', px: 2, height: 44,
        borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none',
      }}
    >
      {/* Brand */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2.5, flexShrink: 0 }}>
        <Box sx={{
          width: 28, height: 28, borderRadius: '7px',
          background: 'linear-gradient(135deg, #00A86B 0%, #003B8E 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 10px rgba(0,168,107,0.4)',
        }}>
          <Typography sx={{ color: '#fff', fontWeight: 900, fontSize: 10 }}>CR</Typography>
        </Box>
        <Box>
          <Typography sx={{ color: '#E5E7EB', fontWeight: 700, fontSize: 12, lineHeight: 1.1 }}>
            {t('common.costaRica')}
          </Typography>
          <Typography sx={{ color: '#6B7280', fontSize: 9, lineHeight: 1 }}>
            {t('common.smartTourism')}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ width: '1px', height: 28, bgcolor: 'rgba(255,255,255,0.08)', mx: 1.5, flexShrink: 0 }} />

      {/* KPI cells */}
      <Box sx={{ display: 'flex', flex: 1, gap: 0, overflow: 'hidden' }}>
        {KPI_DEFS.map(({ key, labelKey, icon, color, format }, i) => {
          const val = getValue(key);
          const trend = raw?.trend?.[key] ?? 0;
          const up = trend >= 0;
          const trendColor = key === 'incidents'
            ? (up ? '#EF4444' : '#22C55E')
            : (up ? '#22C55E' : '#EF4444');
          const label = t(labelKey);

          return (
            <Tooltip key={key} title={label} arrow>
              <Box sx={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', cursor: 'default', px: 0.5,
                borderRight: i < KPI_DEFS.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                transition: 'background 0.15s',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' },
                minWidth: 0,
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, color, opacity: 0.9 }}>
                  {icon}
                  <Typography sx={{ fontSize: 13, fontWeight: 800, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                    <AnimatedNumber value={val} format={format} />
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mt: 0.2 }}>
                  <Typography sx={{ fontSize: 9, color: '#6B7280', lineHeight: 1 }}>{label}</Typography>
                  <Typography sx={{ fontSize: 9, color: trendColor, fontWeight: 700, lineHeight: 1 }}>
                    {up ? '↑' : '↓'}{Math.abs(trend)}%
                  </Typography>
                </Box>
              </Box>
            </Tooltip>
          );
        })}
      </Box>

      <Box sx={{ width: '1px', height: 28, bgcolor: 'rgba(255,255,255,0.08)', mx: 1.5, flexShrink: 0 }} />

      {/* Live indicator */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
        <Box className="live-dot" />
        <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#00A86B', letterSpacing: 1 }}>
          {t('common.live', 'LIVE')}
        </Typography>
      </Box>
    </Box>
  );
}
