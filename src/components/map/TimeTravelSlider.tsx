import React from 'react';
import { Box, Typography, Slider, Chip } from '@mui/material';
import { MdAccessTime } from 'react-icons/md';
import { useTimeTravelStore } from '../../store/timeTravelStore';

export default function TimeTravelSlider() {
  const { years, selectedYear, setYear } = useTimeTravelStore();
  const isPast = selectedYear < 2026;
  const isFuture = selectedYear > 2026;
  const label = isPast ? 'Historical' : isFuture ? 'Forecast' : 'Live';
  const labelColor = isPast ? '#9CA3AF' : isFuture ? '#F97316' : '#00A86B';

  return (
    <Box
      className="glass-panel slide-in-up"
      sx={{
        position: 'absolute', bottom: 12,
        left: '50%', transform: 'translateX(-50%)',
        zIndex: 950, width: 420, px: 2, py: 1, borderRadius: 3,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
        <MdAccessTime size={13} color={labelColor} />
        <Typography sx={{ fontSize: 9, fontWeight: 700, color: labelColor, textTransform: 'uppercase', letterSpacing: 1, flex: 1 }}>
          Time Travel
        </Typography>
        <Chip
          label={`${selectedYear} — ${label}`}
          size="small"
          sx={{ height: 18, fontSize: 9, fontWeight: 800, bgcolor: `${labelColor}18`, color: labelColor, border: `1px solid ${labelColor}33`, '& .MuiChip-label': { px: 0.75 } }}
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Typography sx={{ fontSize: 9, color: '#6B7280', minWidth: 28 }}>{years[0]}</Typography>
        <Slider
          value={selectedYear}
          min={years[0]}
          max={years[years.length - 1]}
          step={1}
          marks={years.map((y) => ({ value: y, label: '' }))}
          onChange={(_, v) => setYear(v as number)}
          sx={{
            color: labelColor, py: 0.75,
            '& .MuiSlider-thumb': { width: 16, height: 16, boxShadow: `0 0 0 3px ${labelColor}33, 0 0 8px ${labelColor}44` },
            '& .MuiSlider-track': { height: 3 },
            '& .MuiSlider-rail': { height: 3, opacity: 0.2 },
            '& .MuiSlider-mark': { width: 3, height: 3, borderRadius: '50%', bgcolor: labelColor, opacity: 0.5 },
          }}
        />
        <Typography sx={{ fontSize: 9, color: '#6B7280', minWidth: 28, textAlign: 'right' }}>{years[years.length - 1]}</Typography>
      </Box>
    </Box>
  );
}
