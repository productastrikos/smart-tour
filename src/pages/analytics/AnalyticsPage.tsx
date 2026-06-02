import React, { useState } from 'react';
import { Box, Paper, Typography, Select, MenuItem, FormControl, InputLabel, Button, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { MdBarChart, MdFilterList, MdRefresh, MdAttachMoney, MdPeople, MdHotel, MdEco, MdTrendingUp } from 'react-icons/md';
import ReactECharts from 'echarts-for-react';
import { motion } from 'framer-motion';
import MapEngine from '../../components/map/MapEngine';
import { useForecast, useVisitors, useAttractions } from '../../hooks/useTourismData';
import { useThemeStore } from '../../store/themeStore';

const REGIONS = ['All', 'Guanacaste', 'Pacific Coast', 'Central Valley', 'Caribbean', 'Osa Peninsula', 'North'];
const SEASONS = ['All', 'Dry Season (Dec-Apr)', 'Green Season (May-Nov)'];
const COUNTRIES = ['All', 'USA', 'Germany', 'Canada', 'UK', 'France', 'Mexico'];

export default function AnalyticsPage() {
  const { t } = useTranslation();
  const forecast = useForecast();
  const visitors = useVisitors();
  const attractions = useAttractions();
  const { mode } = useThemeStore();
  const isDark = mode === 'dark';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const axisColor = isDark ? '#374151' : '#E5E7EB';

  const [region, setRegion] = useState('All');
  const [season, setSeason] = useState('All');
  const [country, setCountry] = useState('All');
  const [metric, setMetric] = useState<'revenue' | 'visitors' | 'occupancy' | 'ecoScore' | 'growth'>('revenue');

  const revenueOption = forecast ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', formatter: (params: { seriesName: string; value: number }[]) => params.map((p) => `${p.seriesName}: $${(p.value / 1e6).toFixed(2)}M`).join('<br/>') },
    legend: { data: ['Actual', 'Forecast'], textStyle: { color: subColor, fontSize: 11 }, top: 0 },
    grid: { left: 8, right: 8, top: 36, bottom: 24, containLabel: true },
    xAxis: { type: 'category', data: forecast.revenue.map((d) => d.month), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { lineStyle: { color: axisColor } }, splitLine: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: subColor, fontSize: 10, formatter: (v: number) => `$${(v / 1e6).toFixed(1)}M` }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    series: [
      { name: 'Actual', type: 'bar', data: forecast.revenue.map((d) => d.actual), itemStyle: { color: '#00A86B', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 28 },
      { name: 'Forecast', type: 'line', data: forecast.revenue.map((d) => d.forecast), lineStyle: { color: '#F97316', width: 2, type: 'dashed' }, itemStyle: { color: '#F97316' }, smooth: true },
    ],
  } : {};

  const visitorForecastOption = forecast ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis' },
    legend: { data: ['Actual', 'Forecast', 'Optimistic', 'Conservative'], textStyle: { color: subColor, fontSize: 11 }, top: 0 },
    grid: { left: 8, right: 8, top: 36, bottom: 24, containLabel: true },
    xAxis: { type: 'category', data: forecast.monthly.map((d) => d.month), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { lineStyle: { color: axisColor } }, splitLine: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: subColor, fontSize: 10 }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    series: [
      { name: 'Actual', type: 'bar', data: forecast.monthly.map((d) => d.actual), itemStyle: { color: '#3B82F6', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 24 },
      { name: 'Forecast', type: 'line', data: forecast.monthly.map((d) => d.forecast), lineStyle: { color: '#F97316', width: 2, type: 'dashed' }, itemStyle: { color: '#F97316' }, smooth: true },
      { name: 'Optimistic', type: 'line', data: forecast.monthly.map((d) => d.optimistic), lineStyle: { color: '#22C55E', width: 1.5, type: 'dotted' }, itemStyle: { color: '#22C55E' }, smooth: true },
      { name: 'Conservative', type: 'line', data: forecast.monthly.map((d) => d.conservative), lineStyle: { color: '#8B5CF6', width: 1.5, type: 'dotted' }, itemStyle: { color: '#8B5CF6' }, smooth: true },
    ],
  } : {};

  const occupancyOption = attractions ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 8, top: 8, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      data: attractions.map((a) => a.name.split(' ').slice(0, 2).join(' ')),
      axisLabel: { color: subColor, fontSize: 9, rotate: 20 },
      axisLine: { lineStyle: { color: axisColor } },
      splitLine: { show: false },
    },
    yAxis: { type: 'value', max: 100, axisLabel: { color: subColor, fontSize: 10, formatter: '{value}%' }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    series: [{
      type: 'bar',
      data: attractions.map((a) => ({
        value: a.utilization.toFixed(1),
        itemStyle: { color: a.utilization > 90 ? '#EF4444' : a.utilization > 70 ? '#F97316' : '#22C55E', borderRadius: [4, 4, 0, 0] },
      })),
      barMaxWidth: 30,
    }],
  } : {};

  const originOption = visitors ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', left: 0, top: 'center', textStyle: { color: subColor, fontSize: 10 } },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['65%', '50%'],
      data: visitors.originCountries.map((c, i) => ({
        name: c.country,
        value: c.visitors,
        itemStyle: { color: ['#3B82F6', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899', '#6B7280'][i] },
      })),
      label: { show: false },
    }],
  } : {};

  const hasFilters = region !== 'All' || season !== 'All' || country !== 'All';

  const METRICS: { key: typeof metric; label: string; icon: React.ReactNode; color: string }[] = [
    { key: 'revenue',   label: 'Revenue',     icon: <MdAttachMoney size={12} />, color: '#F59E0B' },
    { key: 'visitors',  label: 'Visitors',    icon: <MdPeople size={12} />,      color: '#00A86B' },
    { key: 'occupancy', label: 'Occupancy',   icon: <MdHotel size={12} />,       color: '#8B5CF6' },
    { key: 'ecoScore',  label: 'Eco Score',   icon: <MdEco size={12} />,         color: '#10B981' },
    { key: 'growth',    label: 'Growth',      icon: <MdTrendingUp size={12} />,  color: '#3B82F6' },
  ];

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* ── Header row ───────────────────────────────────── */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 1, gap: 1.5, flexWrap: 'wrap' }}>
        <MdBarChart size={20} color="#8B5CF6" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('analytics.title')}</Typography>
        <Chip label="Jun 2026" size="small" sx={{ bgcolor: 'rgba(139,92,246,0.15)', color: '#8B5CF6', fontWeight: 700 }} />

        {/* Metric selector */}
        <Box sx={{ display: 'flex', gap: 0.5, ml: 'auto' }}>
          {METRICS.map(({ key, label, icon, color }) => (
            <Box
              key={key}
              onClick={() => setMetric(key)}
              sx={{
                display: 'flex', alignItems: 'center', gap: 0.4,
                px: 1, py: 0.35, borderRadius: 1.5, cursor: 'pointer',
                bgcolor: metric === key ? `${color}20` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${metric === key ? `${color}50` : 'rgba(255,255,255,0.08)'}`,
                color: metric === key ? color : 'text.secondary',
                transition: 'all 0.15s',
                '&:hover': { bgcolor: `${color}15`, color },
              }}
            >
              {icon}
              <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'inherit' }}>{label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── Main split: map left + charts right ─────────── */}
      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, pb: 1, overflow: 'hidden', minHeight: 0 }}>

        {/* Choropleth map — the analytical centerpiece */}
        <Box sx={{ flex: '0 0 48%', borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
          <MapEngine height="100%" pageMode="analytics" metric={metric} />
          {/* Legend */}
          <Box
            className="glass-panel"
            sx={{ position: 'absolute', bottom: 12, left: 12, px: 1.5, py: 1, borderRadius: 2, zIndex: 20 }}
          >
            <Typography sx={{ fontSize: 9, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1, mb: 0.75 }}>
              {METRICS.find(m => m.key === metric)?.label} by Province
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {['Low', 'Mid', 'High'].map((lbl, i) => {
                const colors = { revenue: ['#F59E0B','#3B82F6','#22C55E'], visitors: ['#F59E0B','#3B82F6','#22C55E'], occupancy: ['#F59E0B','#8B5CF6','#22C55E'], ecoScore: ['#22C55E','#10B981','#059669'], growth: ['#06B6D4','#0EA5E9','#3B82F6'] };
                const c = colors[metric]?.[i] ?? '#6B7280';
                return (
                  <Box key={lbl} sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: 0.5, bgcolor: c }} />
                    <Typography sx={{ fontSize: 9, color: 'text.secondary' }}>{lbl}</Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>

        {/* Charts panel */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, overflow: 'hidden', minWidth: 0 }}>
          {/* Filter bar */}
          <Paper elevation={0} sx={{ p: 1.25, borderRadius: 2, flexShrink: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <MdFilterList size={14} color="#8B5CF6" />
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel sx={{ fontSize: 11 }}>{t('analytics.region')}</InputLabel>
                <Select value={region} onChange={(e) => setRegion(e.target.value)} label={t('analytics.region')} sx={{ fontSize: 11 }}>
                  {REGIONS.map((r) => <MenuItem key={r} value={r} sx={{ fontSize: 11 }}>{r}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel sx={{ fontSize: 11 }}>{t('analytics.country')}</InputLabel>
                <Select value={country} onChange={(e) => setCountry(e.target.value)} label={t('analytics.country')} sx={{ fontSize: 11 }}>
                  {COUNTRIES.map((c) => <MenuItem key={c} value={c} sx={{ fontSize: 11 }}>{c}</MenuItem>)}
                </Select>
              </FormControl>
              {hasFilters && (
                <Button size="small" variant="outlined" color="secondary" onClick={() => { setRegion('All'); setSeason('All'); setCountry('All'); }} startIcon={<MdRefresh size={12} />} sx={{ fontSize: 10, py: 0.3 }}>
                  {t('analytics.reset')}
                </Button>
              )}
            </Box>
          </Paper>

          {/* Charts — scrollable */}
          <Box sx={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1, minHeight: 0 }}>
            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, flexShrink: 0 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                {t('analytics.visitors')} & {t('analytics.forecast')}
              </Typography>
              <Box sx={{ height: 180 }}>
                <ReactECharts option={visitorForecastOption} style={{ height: '100%' }} />
              </Box>
            </Paper>

            <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
              <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, flex: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                  {t('analytics.revenue')} Trend
                </Typography>
                <Box sx={{ height: 150 }}>
                  <ReactECharts option={revenueOption} style={{ height: '100%' }} />
                </Box>
              </Paper>
              <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, flex: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                  Visitor Origin
                </Typography>
                <Box sx={{ height: 150 }}>
                  <ReactECharts option={originOption} style={{ height: '100%' }} />
                </Box>
              </Paper>
            </Box>

            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, flexShrink: 0 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                Attraction {t('analytics.occupancy')}
              </Typography>
              <Box sx={{ height: 150 }}>
                <ReactECharts option={occupancyOption} style={{ height: '100%' }} />
              </Box>
            </Paper>
          </Box>
        </Box>
      </Box>

    </Box>
  );
}
