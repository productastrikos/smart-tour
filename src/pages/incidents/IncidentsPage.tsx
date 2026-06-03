import { useState } from 'react';
import {
  Box, Paper, Typography, Stack, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Tooltip, ToggleButtonGroup, ToggleButton,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { MdWarning, MdRefresh } from 'react-icons/md';
import { motion } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import { useAlerts } from '../../hooks/useTourismData';
import { severityColor, alertTypeIcon } from '../../utils/formatters';
import type { Severity } from '../../types';

const STATUS_FILTERS = ['all', 'active', 'monitoring', 'resolved'];
const SEVERITY_FILTERS: (Severity | 'all')[] = ['all', 'critical', 'high', 'medium', 'low'];

export default function IncidentsPage() {
  const { t } = useTranslation();
  const alerts = useAlerts();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  const filtered = alerts
    ? alerts
        .filter((a) => statusFilter === 'all' || a.status === statusFilter)
        .filter((a) => severityFilter === 'all' || a.severity === severityFilter)
    : [];

  const counts = alerts
    ? {
        critical: alerts.filter((a) => a.severity === 'critical').length,
        high: alerts.filter((a) => a.severity === 'high').length,
        medium: alerts.filter((a) => a.severity === 'medium').length,
        low: alerts.filter((a) => a.severity === 'low').length,
      }
    : { critical: 0, high: 0, medium: 0, low: 0 };

  const statusColor = (status: string) => {
    const m: Record<string, string> = { active: '#EF4444', monitoring: '#F97316', resolved: '#22C55E' };
    return m[status] ?? '#6B7280';
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 1, gap: 2, flexWrap: 'wrap' }}>
        <MdWarning size={20} color="#EF4444" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('incidents.title')}</Typography>
        {(['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => (
          <Chip
            key={s}
            label={`${counts[s]} ${s}`}
            size="small"
            sx={{ bgcolor: `${severityColor(s)}22`, color: severityColor(s), fontWeight: 700, fontSize: 11 }}
          />
        ))}
      </Box>

      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, pb: 1, overflow: 'hidden', minHeight: 0 }}>
        <Box sx={{ flex: 1, borderRadius: 2, overflow: 'hidden' }}>
          <MapEngine height="100%" pageMode="incidents" />
        </Box>

        <Box sx={{ width: 380, display: 'flex', flexDirection: 'column', gap: 1, overflow: 'hidden' }}>
          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary' }}>
                {t('incidents.table')}
              </Typography>
              <Tooltip title="Refresh">
                <IconButton size="small"><MdRefresh size={14} /></IconButton>
              </Tooltip>
            </Box>

            <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexWrap: 'wrap' }}>
              <ToggleButtonGroup value={statusFilter} exclusive onChange={(_, v) => v && setStatusFilter(v)} size="small">
                {STATUS_FILTERS.map((f) => (
                  <ToggleButton key={f} value={f} sx={{ px: 1, py: 0.25, fontSize: 10, fontWeight: 700, '&.Mui-selected': { bgcolor: 'rgba(0,168,107,0.15)', color: '#00A86B' } }}>
                    {f === 'all' ? 'All' : t(`alerts.${f}`)}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>

            <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexWrap: 'wrap' }}>
              <ToggleButtonGroup value={severityFilter} exclusive onChange={(_, v) => v && setSeverityFilter(v)} size="small">
                {SEVERITY_FILTERS.map((f) => (
                  <ToggleButton key={f} value={f} sx={{ px: 1, py: 0.25, fontSize: 10, fontWeight: 700, color: f === 'all' ? 'text.secondary' : severityColor(f), '&.Mui-selected': { bgcolor: f === 'all' ? 'rgba(156,163,175,0.2)' : `${severityColor(f)}22` } }}>
                    {t(`alerts.${f}`)}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>

            <TableContainer sx={{ flex: 1, overflow: 'auto' }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontSize: 10, fontWeight: 700, py: 0.5 }}>Type</TableCell>
                    <TableCell sx={{ fontSize: 10, fontWeight: 700, py: 0.5 }}>{t('incidents.status')}</TableCell>
                    <TableCell sx={{ fontSize: 10, fontWeight: 700, py: 0.5 }}>{t('incidents.priority')}</TableCell>
                    <TableCell sx={{ fontSize: 10, fontWeight: 700, py: 0.5 }}>{t('incidents.location')}</TableCell>
                    <TableCell sx={{ fontSize: 10, fontWeight: 700, py: 0.5 }}>{t('incidents.owner')}</TableCell>
                    <TableCell sx={{ fontSize: 10, fontWeight: 700, py: 0.5 }}>{t('incidents.eta')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((alert, idx) => (
                    <motion.tr
                      key={alert.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.04 }}
                      style={{ display: 'table-row' }}
                    >
                      <TableCell sx={{ py: 0.75, fontSize: 12 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', color: severityColor(alert.severity) }}>{alertTypeIcon(alert.type, 14)}</Box>
                          <Typography variant="caption" noWrap sx={{ maxWidth: 80, fontSize: 11 }}>{alert.title}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 0.75 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: statusColor(alert.status) }} />
                          <Typography variant="caption" sx={{ fontSize: 10 }}>{t(`alerts.${alert.status}`)}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 0.75 }}>
                        <Chip
                          label={t(`alerts.${alert.severity}`)}
                          size="small"
                          sx={{ bgcolor: `${severityColor(alert.severity)}22`, color: severityColor(alert.severity), fontWeight: 700, fontSize: 9, height: 18, '& .MuiChip-label': { px: 0.5 } }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 0.75 }}>
                        <Typography variant="caption" noWrap sx={{ maxWidth: 90, display: 'block', fontSize: 10 }}>{alert.location}</Typography>
                      </TableCell>
                      <TableCell sx={{ py: 0.75 }}>
                        <Typography variant="caption" sx={{ fontSize: 10 }}>{alert.owner}</Typography>
                      </TableCell>
                      <TableCell sx={{ py: 0.75 }}>
                        <Typography variant="caption" sx={{ fontSize: 10 }}>
                          {alert.eta ? new Date(alert.eta).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                        </Typography>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
