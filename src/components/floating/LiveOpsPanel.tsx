import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { MdAccessTime, MdWarning, MdDirectionsBus } from 'react-icons/md';
import { motion } from 'framer-motion';
import type { TourismEvent } from '../../types';

interface Props {
  events: TourismEvent[];
}

export default function LiveOpsPanel({ events }: Props) {
  const active   = events.filter(e => e.status === 'active');
  const upcoming = events.filter(e => e.status === 'upcoming').slice(0, 3);

  const criticalActions = active
    .filter(e => e.impact === 'high')
    .flatMap(e => e.aiActions.slice(0, 1).map(a => ({ action: a, event: e.name })));

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 30, pointerEvents: 'none', width: 520 }}
    >
      <Box sx={{
        backdropFilter: 'blur(14px)',
        bgcolor: 'rgba(10,14,26,0.85)',
        border: '1px solid rgba(249,115,22,0.25)',
        borderRadius: 2,
        px: 1.5, py: 1,
        display: 'flex', gap: 2, alignItems: 'flex-start',
        boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
      }}>

        {/* NOW column */}
        <Box sx={{ minWidth: 140 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#EF4444', boxShadow: '0 0 6px #EF4444', animation: 'pulse 1.5s infinite' }} />
            <Typography sx={{ fontSize: 9, fontWeight: 800, color: '#EF4444', letterSpacing: 1, textTransform: 'uppercase' }}>Now</Typography>
          </Box>
          {active.length === 0 ? (
            <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>No active events</Typography>
          ) : active.map(e => (
            <Typography key={e.id} sx={{ fontSize: 10, color: 'rgba(255,255,255,0.8)', lineHeight: 1.4 }}>
              {e.name.split(' ').slice(0,3).join(' ')} · {e.expectedVisitors.toLocaleString()}
            </Typography>
          ))}
        </Box>

        <Box sx={{ width: '1px', bgcolor: 'rgba(255,255,255,0.08)', alignSelf: 'stretch' }} />

        {/* NEXT 2H column */}
        <Box sx={{ minWidth: 150 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <MdAccessTime size={10} color="#F97316" />
            <Typography sx={{ fontSize: 9, fontWeight: 800, color: '#F97316', letterSpacing: 1, textTransform: 'uppercase' }}>Next 2 Hours</Typography>
          </Box>
          {upcoming.length === 0 ? (
            <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>No upcoming events</Typography>
          ) : upcoming.map(e => (
            <Typography key={e.id} sx={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', lineHeight: 1.4 }}>
              {e.startTime} · {e.name.split(' ').slice(0,2).join(' ')}
            </Typography>
          ))}
        </Box>

        <Box sx={{ width: '1px', bgcolor: 'rgba(255,255,255,0.08)', alignSelf: 'stretch' }} />

        {/* ACTION REQUIRED column */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <MdWarning size={10} color="#EF4444" />
            <Typography sx={{ fontSize: 9, fontWeight: 800, color: '#EF4444', letterSpacing: 1, textTransform: 'uppercase' }}>Action Required</Typography>
          </Box>
          {criticalActions.length === 0 ? (
            <Chip label="All systems normal" size="small" sx={{ height: 16, fontSize: 9, bgcolor: 'rgba(34,197,94,0.15)', color: '#22C55E' }} />
          ) : criticalActions.slice(0, 2).map((ca, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 0.5, alignItems: 'flex-start', mb: 0.25 }}>
              <MdDirectionsBus size={9} color="#F97316" style={{ marginTop: 2, flexShrink: 0 }} />
              <Typography sx={{ fontSize: 9, color: 'rgba(255,255,255,0.7)', lineHeight: 1.4 }}>{ca.action}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </motion.div>
  );
}
