import React from 'react';
import { Box, Paper, Typography, Stack, Chip, LinearProgress, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { MdFlight, MdDirectionsCar, MdDirectionsBoat, MdDirectionsBus, MdLocalPolice, MdLocalHospital, MdSupportAgent } from 'react-icons/md';
import { useMobility } from '../../hooks/useTourismData';

export default function OperationsPanel() {
  const { t } = useTranslation();
  const data = useMobility();

  const congestionColor = (v: number) => v > 80 ? '#EF4444' : v > 60 ? '#F97316' : v > 40 ? '#EAB308' : '#22C55E';

  return (
    <Box sx={{ height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 1 }}>
          {t('transport.title')}
        </Typography>
        {data && (
          <Stack spacing={1}>
            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.5}>
              <MdFlight size={20} color="#3B82F6" />
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>{t('transport.flights')}</Typography>
                  <Typography variant="caption" sx={{ color: '#22C55E', fontWeight: 700 }}>{data.transport.flights.onTime}% {t('transport.onTime')}</Typography>
                </Stack>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>
                  ↑ {data.transport.flights.arrivals} | ↓ {data.transport.flights.departures}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.5}>
              <MdDirectionsCar size={20} color={congestionColor(data.transport.roads.congestionIndex)} />
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>{t('transport.roads')}</Typography>
                  <Typography variant="caption" sx={{ color: congestionColor(data.transport.roads.congestionIndex), fontWeight: 700 }}>
                    {data.transport.roads.congestionIndex}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={data.transport.roads.congestionIndex}
                  sx={{
                    height: 4, borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    '& .MuiLinearProgress-bar': { bgcolor: congestionColor(data.transport.roads.congestionIndex), borderRadius: 2 },
                  }}
                />
              </Box>
            </Stack>

            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.5}>
              <MdDirectionsBoat size={20} color="#06B6D4" />
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>{t('transport.ferries')}</Typography>
                  <Typography variant="caption" sx={{ color: '#22C55E', fontWeight: 700 }}>{data.transport.ferries.onTime}% {t('transport.onTime')}</Typography>
                </Stack>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>
                  {data.transport.ferries.active} active routes
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.5}>
              <MdDirectionsBus size={20} color="#10B981" />
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>{t('transport.shuttles')}</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>{data.transport.shuttles.active} active</Typography>
                </Stack>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>
                  {data.transport.shuttles.passengers.toLocaleString()} passengers today
                </Typography>
              </Box>
            </Stack>
          </Stack>
        )}
      </Paper>

      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 1 }}>
          Emergency Services
        </Typography>
        <Stack spacing={0.75}>
          {[
            { icon: <MdLocalPolice size={18} />, label: 'Police', status: 'Operational', color: '#3B82F6' },
            { icon: <MdLocalHospital size={18} />, label: 'Medical', status: 'Operational', color: '#EF4444' },
            { icon: <MdSupportAgent size={18} />, label: 'Tourist Help', status: 'Active 24/7', color: '#00A86B' },
          ].map(({ icon, label, status, color }) => (
            <Stack key={label} direction="row" sx={{ alignItems: 'center' }} spacing={1.5}>
              <Box sx={{ color }}>{icon}</Box>
              <Typography variant="caption" sx={{ flex: 1, fontWeight: 600 }}>{label}</Typography>
              <Chip
                label={status}
                size="small"
                sx={{ bgcolor: `${color}22`, color, fontWeight: 700, fontSize: 10, height: 20 }}
              />
            </Stack>
          ))}
        </Stack>
      </Paper>

      {data && (
        <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 1 }}>
            Road Status
          </Typography>
          <Stack spacing={0.75}>
            {data.transport.roads.routes.map((route) => {
              const statusColor = route.status === 'closed' ? '#EF4444' : route.status === 'moderate' ? '#F97316' : '#22C55E';
              return (
                <Stack key={route.id} direction="row" sx={{ alignItems: 'center' }} spacing={1}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: statusColor, flexShrink: 0 }} />
                  <Typography variant="caption" sx={{ flex: 1, fontSize: 11 }} noWrap>{route.name}</Typography>
                  <Typography variant="caption" sx={{ color: statusColor, fontWeight: 700, fontSize: 10 }}>{route.congestion}%</Typography>
                </Stack>
              );
            })}
          </Stack>
        </Paper>
      )}
    </Box>
  );
}
