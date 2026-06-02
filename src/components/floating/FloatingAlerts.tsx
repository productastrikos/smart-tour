import React, { useState } from 'react';
import { Box, Typography, IconButton, Chip } from '@mui/material';
import { MdWarning, MdExpandMore, MdExpandLess } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import { useAlerts } from '../../hooks/useTourismData';
import { severityColor, alertTypeIcon } from '../../utils/formatters';

export default function FloatingAlerts() {
  const alerts = useAlerts();
  const [expanded, setExpanded] = useState(true);

  const active = alerts?.filter((a) => a.status !== 'resolved') ?? [];
  const critical = active.filter((a) => a.severity === 'critical').length;
  const high = active.filter((a) => a.severity === 'high').length;

  return (
    <Box
      className="glass-panel slide-in-left"
      sx={{ position: 'absolute', bottom: 64, left: 72, zIndex: 950, width: 256, maxHeight: expanded ? 320 : 'auto', overflow: 'hidden' }}
    >
      <Box
        sx={{ px: 1.5, py: 0.9, display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', borderBottom: expanded ? '1px solid rgba(255,255,255,0.06)' : 'none' }}
        onClick={() => setExpanded((v) => !v)}
      >
        <MdWarning size={14} color="#EF4444" />
        <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#E5E7EB', flex: 1 }}>Active Alerts</Typography>
        {critical > 0 && (
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#EF4444', boxShadow: '0 0 6px #EF4444', flexShrink: 0 }} />
        )}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {critical > 0 && <Chip label={critical} size="small" sx={{ height: 16, fontSize: 9, fontWeight: 800, bgcolor: 'rgba(239,68,68,0.2)', color: '#EF4444', '& .MuiChip-label': { px: 0.5 } }} />}
          {high > 0 && <Chip label={high} size="small" sx={{ height: 16, fontSize: 9, fontWeight: 800, bgcolor: 'rgba(249,115,22,0.2)', color: '#F97316', '& .MuiChip-label': { px: 0.5 } }} />}
        </Box>
        <IconButton size="small" sx={{ p: 0.1, color: '#6B7280' }}>
          {expanded ? <MdExpandLess size={14} /> : <MdExpandMore size={14} />}
        </IconButton>
      </Box>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Box sx={{ p: 0.75, maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {active.slice(0, 6).map((alert) => {
                const sColor = severityColor(alert.severity);
                return (
                  <Box
                    key={alert.id}
                    sx={{
                      display: 'flex', alignItems: 'flex-start', gap: 0.75, p: 0.75, borderRadius: 1.5,
                      bgcolor: `${sColor}08`, borderLeft: `2px solid ${sColor}`,
                      transition: 'background 0.15s', '&:hover': { bgcolor: `${sColor}12` },
                    }}
                  >
                    <Typography sx={{ fontSize: 14, lineHeight: 1, flexShrink: 0 }}>{alertTypeIcon(alert.type)}</Typography>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#E5E7EB', lineHeight: 1.2 }} noWrap>
                        {alert.title}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                        <Typography sx={{ fontSize: 9, color: '#6B7280' }} noWrap>{alert.location}</Typography>
                        {alert.status === 'active' && (
                          <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: '#EF4444', flexShrink: 0, animation: 'livePulse 2s infinite' }} />
                        )}
                      </Box>
                    </Box>
                    <Box sx={{ px: 0.5, py: 0.15, borderRadius: 0.5, bgcolor: `${sColor}20`, flexShrink: 0 }}>
                      <Typography sx={{ fontSize: 8, fontWeight: 800, color: sColor, textTransform: 'uppercase' }}>
                        {alert.severity.slice(0, 3)}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
              {active.length === 0 && (
                <Typography sx={{ fontSize: 11, color: '#6B7280', textAlign: 'center', py: 1 }}>No active alerts</Typography>
              )}
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
