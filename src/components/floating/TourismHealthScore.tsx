import React, { useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { MdExpandMore, MdExpandLess } from 'react-icons/md';
import ReactECharts from 'echarts-for-react';
import { useKPIs } from '../../hooks/useTourismData';

export default function TourismHealthScore() {
  const data = useKPIs();
  const [expanded, setExpanded] = useState(false);

  const score = data ? Math.round(
    (data.sustainabilityScore * 0.3 + data.safetyIndex * 0.3 + (100 - data.hotelOccupancy) * 0.1 + 80 * 0.3)
  ) : 89;

  const color = score >= 85 ? '#00A86B' : score >= 70 ? '#F59E0B' : '#EF4444';
  const label = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : 'At Risk';

  const gaugeOption = {
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge',
      startAngle: 200, endAngle: -20,
      min: 0, max: 100,
      radius: '90%',
      center: ['50%', '58%'],
      progress: { show: true, width: 6, itemStyle: { color } },
      axisLine: { lineStyle: { width: 6, color: [[1, 'rgba(255,255,255,0.08)']] } },
      pointer: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      detail: { show: false },
      data: [{ value: score }],
      animationDuration: 1200,
      animationEasingUpdate: 'cubicOut',
    }],
  };

  const subMetrics = data ? [
    { label: 'Eco',     value: data.sustainabilityScore, color: '#10B981' },
    { label: 'Safety',  value: data.safetyIndex,          color: '#06B6D4' },
    { label: 'Svc',     value: 88,                        color: '#8B5CF6' },
    { label: 'Inf',     value: 82,                        color: '#3B82F6' },
  ] : [];

  return (
    <Box
      className="glass-panel"
      sx={{ position: 'absolute', top: 56, right: 12, zIndex: 950, width: 150, overflow: 'hidden' }}
    >
      <Box
        sx={{ px: 1.25, py: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        onClick={() => setExpanded((v) => !v)}
      >
        <Typography sx={{ fontSize: 9, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1 }}>
          Tourism Health
        </Typography>
        <IconButton size="small" sx={{ p: 0.1, color: '#6B7280' }}>
          {expanded ? <MdExpandLess size={14} /> : <MdExpandMore size={14} />}
        </IconButton>
      </Box>

      <Box sx={{ px: 1, pt: 0.5, pb: 0.75, position: 'relative' }}>
        <Box sx={{ height: 80, position: 'relative' }}>
          <ReactECharts option={gaugeOption} style={{ height: '100%' }} />
          <Box sx={{ position: 'absolute', bottom: 12, left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
            <Typography sx={{ fontSize: 22, fontWeight: 900, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
              {score}
            </Typography>
            <Typography sx={{ fontSize: 9, fontWeight: 700, color: '#6B7280' }}>/100</Typography>
          </Box>
        </Box>
        <Box sx={{ textAlign: 'center', mt: -0.5 }}>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 0.75, py: 0.2, borderRadius: 1, bgcolor: `${color}18`, border: `1px solid ${color}33` }}>
            <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: color, boxShadow: `0 0 4px ${color}` }} />
            <Typography sx={{ fontSize: 9, fontWeight: 700, color }}>{label}</Typography>
          </Box>
        </Box>
      </Box>

      {expanded && (
        <Box sx={{ px: 1.25, pb: 1, borderTop: '1px solid rgba(255,255,255,0.06)', pt: 0.75 }}>
          {subMetrics.map(({ label, value, color: c }) => (
            <Box key={label} sx={{ mb: 0.6 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
                <Typography sx={{ fontSize: 9, color: '#9CA3AF' }}>{label}</Typography>
                <Typography sx={{ fontSize: 9, fontWeight: 700, color: c }}>{value}</Typography>
              </Box>
              <Box sx={{ height: 3, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.06)' }}>
                <Box sx={{ height: '100%', width: `${value}%`, borderRadius: 2, bgcolor: c, boxShadow: `0 0 4px ${c}66`, transition: 'width 0.8s ease-out' }} />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
