import { Box, Paper, Typography, Stack, Chip, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useAlerts } from '../../hooks/useTourismData';
import { useAlertStore } from '../../store/alertStore';
import { severityColor, alertTypeIcon } from '../../utils/formatters';
import type { Severity } from '../../types';

const SEVERITY_FILTERS: (Severity | 'all')[] = ['all', 'critical', 'high', 'medium', 'low'];

export default function AlertPanel() {
  const { t } = useTranslation();
  const alerts = useAlerts();
  const { severityFilter, setSeverityFilter } = useAlertStore();

  const filtered = alerts
    ? severityFilter === 'all'
      ? alerts
      : alerts.filter((a) => a.severity === severityFilter)
    : [];

  const statusChipColor = (status: string): 'error' | 'warning' | 'success' | 'default' => {
    const map: Record<string, 'error' | 'warning' | 'success'> = {
      active: 'error',
      monitoring: 'warning',
      resolved: 'success',
    };
    return map[status] ?? 'default';
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#EF4444' }}>
          {t('alerts.title')}
        </Typography>
        <Chip
          label={`${filtered.length} active`}
          size="small"
          sx={{ bgcolor: 'rgba(239,68,68,0.15)', color: '#EF4444', fontWeight: 700, fontSize: 11 }}
        />
      </Stack>

      <ToggleButtonGroup
        value={severityFilter}
        exclusive
        onChange={(_, v) => v && setSeverityFilter(v)}
        size="small"
        sx={{ mb: 1, flexWrap: 'wrap', gap: 0.5, '& .MuiToggleButtonGroup-grouped': { border: 'none', borderRadius: '6px !important', mx: 0 } }}
      >
        {SEVERITY_FILTERS.map((f) => (
          <ToggleButton
            key={f}
            value={f}
            sx={{
              px: 1, py: 0.25, fontSize: 10, fontWeight: 700,
              color: f === 'all' ? 'text.secondary' : severityColor(f),
              '&.Mui-selected': {
                bgcolor: f === 'all' ? 'rgba(156,163,175,0.2)' : `${severityColor(f)}22`,
                color: f === 'all' ? 'text.primary' : severityColor(f),
              },
            }}
          >
            {t(`alerts.${f}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Box sx={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <AnimatePresence>
          {filtered.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              layout
            >
              <Paper
                elevation={0}
                sx={{
                  p: 1.25,
                  borderRadius: 2,
                  borderLeft: `3px solid ${severityColor(alert.severity)}`,
                  bgcolor: `${severityColor(alert.severity)}08`,
                }}
              >
                <Stack direction="row" sx={{ alignItems: 'flex-start' }} spacing={1}>
                  <Box sx={{ display: 'flex', alignItems: 'center', color: severityColor(alert.severity) }}>{alertTypeIcon(alert.type, 18)}</Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 12, lineHeight: 1.2 }}>
                        {alert.title}
                      </Typography>
                      <Chip
                        label={t(`alerts.${alert.status}`)}
                        size="small"
                        color={statusChipColor(alert.status)}
                        sx={{ fontSize: 9, height: 18, '& .MuiChip-label': { px: 0.75 } }}
                      />
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25, fontSize: 11 }}>
                      {alert.location}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: 10 }}>
                      {t('alerts.owner')}: {alert.owner}
                    </Typography>
                    {alert.eta && (
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: 10 }}>
                        {t('alerts.eta')}: {new Date(alert.eta).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </Paper>
            </motion.div>
          ))}
        </AnimatePresence>
      </Box>
    </Box>
  );
}
