import React from 'react';
import { Box, Paper, Typography, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import ReactECharts from 'echarts-for-react';
import { useVisitors } from '../../hooks/useTourismData';
import { useThemeStore } from '../../store/themeStore';

const PERSONA_COLORS = ['#F97316', '#10B981', '#8B5CF6', '#3B82F6', '#EC4899'];
const ORIGIN_COLORS = ['#3B82F6', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899', '#6B7280'];

export default function VisitorPanel() {
  const { t } = useTranslation();
  const data = useVisitors();
  const { mode } = useThemeStore();
  const isDark = mode === 'dark';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const axisColor = isDark ? '#374151' : '#E5E7EB';

  const pieOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { show: false },
    series: [{
      type: 'pie',
      radius: ['45%', '75%'],
      center: ['50%', '55%'],
      data: data.originCountries.map((c, i) => ({
        name: c.country, value: c.visitors,
        itemStyle: { color: ORIGIN_COLORS[i] },
      })),
      label: { show: false },
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
    }],
  } : {};

  const personaOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 8, top: 8, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.personas.map((p) => t(`visitor.${p.type.toLowerCase()}`)),
      axisLine: { lineStyle: { color: axisColor } },
      axisLabel: { color: subColor, fontSize: 10 },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: subColor, fontSize: 10 },
      splitLine: { lineStyle: { color: axisColor, type: 'dashed' } },
    },
    series: [{
      type: 'bar',
      data: data.personas.map((p, i) => ({ value: p.count, itemStyle: { color: PERSONA_COLORS[i], borderRadius: [4, 4, 0, 0] } })),
      barMaxWidth: 28,
    }],
  } : {};

  const trendOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis' },
    grid: { left: 8, right: 8, top: 8, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.trend.map((d) => d.month),
      axisLine: { lineStyle: { color: axisColor } },
      axisLabel: { color: subColor, fontSize: 10 },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: subColor, fontSize: 10 },
      splitLine: { lineStyle: { color: axisColor, type: 'dashed' } },
    },
    series: [{
      type: 'line',
      data: data.trend.map((d) => d.visitors),
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { color: '#00A86B', width: 2.5 },
      itemStyle: { color: '#00A86B' },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(0,168,107,0.25)' },
            { offset: 1, color: 'rgba(0,168,107,0.02)' },
          ],
        },
      },
    }],
  } : {};

  const stayOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 8, top: 8, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.stayDuration.map((d) => `${d.days}d`),
      axisLabel: { color: subColor, fontSize: 10 },
      axisLine: { lineStyle: { color: axisColor } },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: subColor, fontSize: 10 },
      splitLine: { lineStyle: { color: axisColor, type: 'dashed' } },
    },
    series: [{
      type: 'bar',
      data: data.stayDuration.map((d) => ({
        value: d.count,
        itemStyle: { color: '#3B82F6', borderRadius: [4, 4, 0, 0] },
      })),
      barMaxWidth: 32,
    }],
  } : {};

  const SectionHeader = ({ title }: { title: string }) => (
    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, display: 'block', mb: 0.5 }}>
      {title}
    </Typography>
  );

  return (
    <Box sx={{ height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1, p: 1.5, pr: 0.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#00A86B', mb: 0.5 }}>
        {t('visitor.title')}
      </Typography>

      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
        <SectionHeader title={t('visitor.origins')} />
        <Box sx={{ height: 160 }}>
          <ReactECharts option={pieOption} style={{ height: '100%' }} />
        </Box>
        {data && (
          <Stack spacing={0.25} sx={{ mt: 0.5 }}>
            {data.originCountries.slice(0, 5).map((c, i) => (
              <Stack key={c.country} direction="row" sx={{ alignItems: 'center' }} spacing={1}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: ORIGIN_COLORS[i], flexShrink: 0 }} />
                <Typography variant="caption" sx={{ flex: 1, fontSize: 11 }}>{c.country}</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 11 }}>{c.percentage}%</Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </Paper>

      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
        <SectionHeader title={t('visitor.personas')} />
        <Box sx={{ height: 120 }}>
          <ReactECharts option={personaOption} style={{ height: '100%' }} />
        </Box>
      </Paper>

      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
        <SectionHeader title={t('visitor.stayDuration')} />
        <Box sx={{ height: 100 }}>
          <ReactECharts option={stayOption} style={{ height: '100%' }} />
        </Box>
      </Paper>

      <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
        <SectionHeader title={t('visitor.trend')} />
        <Box sx={{ height: 110 }}>
          <ReactECharts option={trendOption} style={{ height: '100%' }} />
        </Box>
      </Paper>
    </Box>
  );
}
