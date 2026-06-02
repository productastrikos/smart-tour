import React from 'react';
import { Box, Paper, Typography, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { MdEco, MdForest, MdWaterDrop, MdDeleteOutline } from 'react-icons/md';
import ReactECharts from 'echarts-for-react';
import MapEngine from '../../components/map/MapEngine';
import { useSustainability } from '../../hooks/useTourismData';
import { useThemeStore } from '../../store/themeStore';

export default function SustainabilityPage() {
  const { t } = useTranslation();
  const data = useSustainability();
  const { mode } = useThemeStore();
  const isDark = mode === 'dark';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const axisColor = isDark ? '#374151' : '#E5E7EB';

  const carbonOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis' },
    legend: { data: [t('sustainability.emissions'), t('sustainability.offset'), t('sustainability.net')], textStyle: { color: subColor, fontSize: 10 }, top: 0 },
    grid: { left: 8, right: 8, top: 36, bottom: 24, containLabel: true },
    xAxis: { type: 'category', data: data.carbonTrend.map((d) => d.month), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { lineStyle: { color: axisColor } }, splitLine: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: subColor, fontSize: 10 }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    series: [
      { name: t('sustainability.emissions'), type: 'bar', data: data.carbonTrend.map((d) => d.emissions), itemStyle: { color: '#EF4444', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 20 },
      { name: t('sustainability.offset'), type: 'bar', data: data.carbonTrend.map((d) => d.offset), itemStyle: { color: '#10B981', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 20 },
      { name: t('sustainability.net'), type: 'line', data: data.carbonTrend.map((d) => d.net), lineStyle: { color: '#F59E0B', width: 2 }, itemStyle: { color: '#F59E0B' }, smooth: true },
    ],
  } : {};

  const waterOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis' },
    grid: { left: 8, right: 8, top: 8, bottom: 24, containLabel: true },
    xAxis: { type: 'category', data: data.waterConsumption.map((d) => d.month), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { lineStyle: { color: axisColor } }, splitLine: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: subColor, fontSize: 10 }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    series: [{
      type: 'line', data: data.waterConsumption.map((d) => d.liters), smooth: true,
      lineStyle: { color: '#3B82F6', width: 2 }, itemStyle: { color: '#3B82F6' },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(59,130,246,0.3)' }, { offset: 1, color: 'rgba(59,130,246,0.02)' }] } },
    }],
  } : {};

  const wasteOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 8, top: 8, bottom: 24, containLabel: true },
    xAxis: { type: 'category', data: data.wasteGeneration.map((d) => d.month), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { lineStyle: { color: axisColor } }, splitLine: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: subColor, fontSize: 10 }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    series: [
      { name: 'Total', type: 'bar', data: data.wasteGeneration.map((d) => d.kg), itemStyle: { color: '#F97316', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 20 },
      { name: t('sustainability.recycled'), type: 'bar', data: data.wasteGeneration.map((d) => d.recycled), itemStyle: { color: '#10B981', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 20 },
    ],
  } : {};

  const ecoScoreOption = data ? {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 8, top: 8, bottom: 8, containLabel: true },
    xAxis: { type: 'value', min: 70, max: 100, axisLabel: { color: subColor, fontSize: 10 }, splitLine: { lineStyle: { color: axisColor, type: 'dashed' } } },
    yAxis: { type: 'category', data: data.ecoScoreByRegion.map((r) => r.region), axisLabel: { color: subColor, fontSize: 10 }, axisLine: { show: false } },
    series: [{
      type: 'bar',
      data: data.ecoScoreByRegion.map((r) => ({
        value: r.score,
        itemStyle: { color: r.score >= 90 ? '#10B981' : r.score >= 85 ? '#00A86B' : '#3B82F6', borderRadius: [0, 4, 4, 0] },
      })),
      barMaxWidth: 18,
      label: { show: true, position: 'right', color: subColor, fontSize: 10 },
    }],
  } : {};

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5, pb: 1, gap: 2 }}>
        <MdEco size={20} color="#10B981" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('sustainability.title')}</Typography>
        {data && (
          <>
            <Chip label={`Score: ${data.score}`} size="small" sx={{ bgcolor: 'rgba(16,185,129,0.15)', color: '#10B981', fontWeight: 800 }} />
            <Chip label={`${data.protectedAreas.percentage}% Protected Land`} size="small" sx={{ bgcolor: 'rgba(0,168,107,0.1)', color: '#00A86B', fontWeight: 700 }} />
          </>
        )}
      </Box>

      <Box sx={{ flex: 1, display: 'flex', gap: 1, px: 1.5, pb: 1, overflow: 'hidden', minHeight: 0 }}>
        <Box sx={{ flex: 1, borderRadius: 2, overflow: 'hidden' }}>
          <MapEngine height="100%" pageMode="sustainability" />
        </Box>

        <Box sx={{ width: 300, display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
          {data && (
            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                {[
                  { icon: <MdForest size={20} color="#10B981" />, label: t('sustainability.nationalParks'), value: data.protectedAreas.nationalParks },
                  { icon: <MdEco size={20} color="#00A86B" />, label: t('sustainability.wildlifeRefuges'), value: data.protectedAreas.wildlifeRefuges },
                ].map(({ icon, label, value }) => (
                  <Box key={label} sx={{ flex: 1, textAlign: 'center' }}>
                    {icon}
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>{value}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>{label}</Typography>
                  </Box>
                ))}
              </Box>
            </Paper>
          )}

          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              {t('sustainability.carbonTrend')}
            </Typography>
            <Box sx={{ height: 160 }}>
              <ReactECharts option={carbonOption} style={{ height: '100%' }} />
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <MdWaterDrop size={16} color="#3B82F6" />
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary' }}>
                {t('sustainability.water')}
              </Typography>
            </Box>
            <Box sx={{ height: 100 }}>
              <ReactECharts option={waterOption} style={{ height: '100%' }} />
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <MdDeleteOutline size={16} color="#F97316" />
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary' }}>
                {t('sustainability.waste')}
              </Typography>
            </Box>
            <Box sx={{ height: 100 }}>
              <ReactECharts option={wasteOption} style={{ height: '100%' }} />
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, fontSize: 10, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              {t('sustainability.ecoScore')}
            </Typography>
            <Box sx={{ height: 160 }}>
              <ReactECharts option={ecoScoreOption} style={{ height: '100%' }} />
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
