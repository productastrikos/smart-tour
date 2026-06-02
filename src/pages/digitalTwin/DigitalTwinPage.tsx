import React, { useState } from 'react';
import { Box, Paper, Typography, Stack, Chip, FormControlLabel, Switch } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { MdDeviceHub, MdBolt } from 'react-icons/md';
import ReactECharts from 'echarts-for-react';
import { motion } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import { useAttractions } from '../../hooks/useTourismData';
import { useThemeStore } from '../../store/themeStore';
import { useTimeTravelStore } from '../../store/timeTravelStore';
import forecastData from '../../data/forecast.json';

export default function DigitalTwinPage() {
  const { t } = useTranslation();
  const attractions = useAttractions();
  const { mode } = useThemeStore();
  const { selectedYear } = useTimeTravelStore();
  const isDark = mode === 'dark';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const axisColor = isDark ? '#374151' : '#E5E7EB';
  const [showAI, setShowAI] = useState(true);

  const ttData = (forecastData.timeTravel as Record<string, Record<string, number>>)[String(selectedYear)];

  const forecastOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis' },
    legend: { data: ['Actual', 'Forecast', 'Optimistic', 'Conservative'], textStyle: { color: subColor, fontSize: 10 }, top: 0 },
    grid: { left: 8, right: 8, top: 40, bottom: 24, containLabel: true },
    xAxis: { type: 'category', data: forecastData.monthly.map((m) => m.month), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { lineStyle: { color: axisColor } }, splitLine: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: subColor, fontSize: 10 }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    series: [
      { name: 'Actual', type: 'bar', data: forecastData.monthly.map((m) => m.actual), itemStyle: { color: '#00A86B', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 24 },
      ...(showAI ? [
        { name: 'Forecast', type: 'line', data: forecastData.monthly.map((m) => m.forecast), lineStyle: { color: '#F97316', width: 2, type: 'dashed' }, itemStyle: { color: '#F97316' }, smooth: true },
        { name: 'Optimistic', type: 'line', data: forecastData.monthly.map((m) => m.optimistic), lineStyle: { color: '#3B82F6', width: 1.5, type: 'dotted' }, itemStyle: { color: '#3B82F6' }, smooth: true },
        { name: 'Conservative', type: 'line', data: forecastData.monthly.map((m) => m.conservative), lineStyle: { color: '#8B5CF6', width: 1.5, type: 'dotted' }, itemStyle: { color: '#8B5CF6' }, smooth: true },
      ] : []),
    ],
  };

  const capacityOption = attractions ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 8, top: 8, bottom: 8, containLabel: true },
    xAxis: { type: 'value', axisLabel: { color: subColor, fontSize: 10 }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    yAxis: { type: 'category', data: attractions.slice(0, 6).map((a) => a.name.split(' ').slice(0, 2).join(' ')), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { show: false } },
    series: [{
      name: 'Current',
      type: 'bar',
      data: attractions.slice(0, 6).map((a) => ({
        value: a.currentVisitors,
        itemStyle: { color: a.utilization > 90 ? '#EF4444' : a.utilization > 70 ? '#F97316' : '#00A86B', borderRadius: [0, 3, 3, 0] },
      })),
      barMaxWidth: 18,
    }],
  } : {};

  const infraOption = {
    backgroundColor: 'transparent',
    tooltip: { formatter: '{a} <br/>{b}: {c}%' },
    radar: {
      indicator: [
        { name: 'Roads', max: 100 }, { name: 'Parking', max: 100 },
        { name: 'Hotels', max: 100 }, { name: 'Utilities', max: 100 },
        { name: 'Emergency', max: 100 }, { name: 'Digital', max: 100 },
      ],
      axisName: { color: subColor, fontSize: 10 },
      splitLine: { lineStyle: { color: axisColor } },
      splitArea: { show: false },
      axisLine: { lineStyle: { color: axisColor } },
    },
    series: [{
      type: 'radar',
      data: [{
        value: [62, 76, 78, 85, 92, 88],
        name: 'Infrastructure Load',
        lineStyle: { color: '#00A86B', width: 2 },
        areaStyle: { color: 'rgba(0,168,107,0.15)' },
        itemStyle: { color: '#00A86B' },
      }],
    }],
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 1, gap: 2 }}>
        <MdDeviceHub size={20} color="#00A86B" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('digitalTwin.title')}</Typography>
        <Chip label={`${selectedYear}`} size="small" sx={{ bgcolor: 'rgba(0,168,107,0.15)', color: '#00A86B', fontWeight: 700 }} />
        <Box sx={{ ml: 'auto' }}>
          <FormControlLabel
            control={<Switch checked={showAI} onChange={(e) => setShowAI(e.target.checked)} size="small" color="primary" />}
            label={<Typography variant="caption" sx={{ fontWeight: 700 }}>{t('digitalTwin.aiForecast')}</Typography>}
          />
        </Box>
      </Box>

      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, pb: 1, overflow: 'hidden', minHeight: 0 }}>
        <Box sx={{ flex: 1, borderRadius: 2, overflow: 'hidden' }}>
          <MapEngine height="100%" pageMode="digitalTwin" />
        </Box>

        <Box sx={{ width: 280, display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 1 }}>
                {t('digitalTwin.aiForecast')}
              </Typography>
              <FormControlLabel
                control={<Switch checked={showAI} onChange={(e) => setShowAI(e.target.checked)} size="small" color="primary" />}
                label={<Typography variant="caption">Show AI Layers</Typography>}
                sx={{ mb: 0.5 }}
              />
              <Box sx={{ height: 180 }}>
                <ReactECharts option={forecastOption} style={{ height: '100%' }} />
              </Box>
            </Paper>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 1 }}>
                {t('digitalTwin.attractionCapacity')}
              </Typography>
              <Box sx={{ height: 160 }}>
                <ReactECharts option={capacityOption} style={{ height: '100%' }} />
              </Box>
            </Paper>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 1 }}>
                {t('digitalTwin.infrastructureLoad')}
              </Typography>
              <Box sx={{ height: 160 }}>
                <ReactECharts option={infraOption} style={{ height: '100%' }} />
              </Box>
            </Paper>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <MdBolt size={16} color="#F59E0B" />
                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary' }}>
                  Year Snapshot — {selectedYear}
                </Typography>
              </Box>
              {ttData && (
                <Stack spacing={0.75}>
                  {[
                    { label: 'Visitors', value: ttData.visitors?.toLocaleString(), color: '#00A86B' },
                    { label: 'Revenue', value: `$${(ttData.revenue / 1e6).toFixed(2)}M`, color: '#F59E0B' },
                    { label: 'Occupancy', value: `${ttData.occupancy}%`, color: '#8B5CF6' },
                    { label: 'Eco Score', value: `${ttData.sustainability}`, color: '#10B981' },
                  ].map(({ label, value, color }) => (
                    <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{label}</Typography>
                      <Typography variant="caption" sx={{ fontWeight: 700, color }}>{value}</Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </Paper>
          </motion.div>
        </Box>
      </Box>
    </Box>
  );
}
