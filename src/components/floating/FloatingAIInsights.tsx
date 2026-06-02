import { useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { MdAutoAwesome, MdExpandMore, MdExpandLess, MdTrendingUp, MdWarning, MdEco, MdDirectionsCar } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import { useAutoTranslateBatch } from '../../hooks/useAutoTranslate';
import { useTranslation } from 'react-i18next';

const INSIGHTS_EN = [
  {
    icon: <MdWarning size={13} />, color: '#EF4444',
    title: 'High crowd risk',
    body: 'Manuel Antonio NP at 95% — redirect traffic to Quepos.',
    action: 'Dispatch shuttle ›',
    priority: 'critical',
  },
  {
    icon: <MdTrendingUp size={13} />, color: '#00A86B',
    title: 'Revenue peak window',
    body: 'Weekend surge forecast +28%. Deploy premium pricing.',
    action: 'View forecast ›',
    priority: 'opportunity',
  },
  {
    icon: <MdDirectionsCar size={13} />, color: '#F97316',
    title: 'Route 32 congestion',
    body: 'Avg delay 45 min. 840 tourists affected heading to Limón.',
    action: 'Reroute GPS ›',
    priority: 'high',
  },
  {
    icon: <MdEco size={13} />, color: '#10B981',
    title: 'Eco milestone',
    body: 'Carbon offset exceeded by 12% this month — new record.',
    action: 'View report ›',
    priority: 'info',
  },
];

const priorityColor: Record<string, string> = {
  critical: '#EF4444', high: '#F97316', opportunity: '#00A86B', info: '#3B82F6',
};

function InsightBody({ ins }: { ins: typeof INSIGHTS_EN[0] }) {
  const texts = useAutoTranslateBatch({
    title: ins.title,
    body: ins.body,
    action: ins.action,
    priority: ins.priority,
  });
  const c = priorityColor[ins.priority];

  return (
    <Box sx={{ p: 1.25 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
        <Box sx={{ width: 26, height: 26, borderRadius: 1.5, bgcolor: `${c}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: c, flexShrink: 0 }}>
          {ins.icon}
        </Box>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#E5E7EB', lineHeight: 1.2 }}>
            {texts.title}
          </Typography>
          <Box sx={{ px: 0.5, py: 0.1, borderRadius: 0.5, bgcolor: `${c}18`, display: 'inline-block' }}>
            <Typography sx={{ fontSize: 8, fontWeight: 700, color: c, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {texts.priority}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Typography sx={{ fontSize: 11, color: '#9CA3AF', lineHeight: 1.5, mb: 1 }}>
        {texts.body}
      </Typography>

      <Box
        sx={{
          display: 'inline-flex', alignItems: 'center', gap: 0.4,
          px: 0.75, py: 0.3, borderRadius: 1, cursor: 'pointer',
          bgcolor: `${c}15`, border: `1px solid ${c}30`,
          transition: 'all 0.15s', '&:hover': { bgcolor: `${c}25` },
        }}
      >
        <Typography sx={{ fontSize: 10, fontWeight: 700, color: c }}>{texts.action}</Typography>
      </Box>
    </Box>
  );
}

export default function FloatingAIInsights() {
  const [expanded, setExpanded] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const { t } = useTranslation();

  return (
    <Box
      className="glass-panel slide-in-right"
      sx={{ position: 'absolute', bottom: 64, right: 12, zIndex: 950, width: 240, overflow: 'hidden' }}
    >
      <Box
        sx={{ px: 1.5, py: 0.9, display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', borderBottom: expanded ? '1px solid rgba(255,255,255,0.06)' : 'none' }}
        onClick={() => setExpanded((v) => !v)}
      >
        <Box sx={{ color: '#A78BFA', display: 'flex' }}><MdAutoAwesome size={14} /></Box>
        <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#E5E7EB', flex: 1 }}>{t('ai.insights', 'AI Insights')}</Typography>
        <Box sx={{ display: 'flex', gap: 0.4 }}>
          {INSIGHTS_EN.map((ins, i) => (
            <Box
              key={i}
              sx={{
                width: 5, height: 5, borderRadius: '50%',
                bgcolor: i === activeIdx ? priorityColor[ins.priority] : 'rgba(255,255,255,0.15)',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
              onClick={(e) => { e.stopPropagation(); setActiveIdx(i); }}
            />
          ))}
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
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <InsightBody ins={INSIGHTS_EN[activeIdx]} />
              </motion.div>
            </AnimatePresence>

            <Box sx={{ px: 1.25, pb: 1, display: 'flex', gap: 0.5 }}>
              {INSIGHTS_EN.map((ins, i) => (
                <Box
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  sx={{
                    flex: 1, height: 2, borderRadius: 1, cursor: 'pointer',
                    bgcolor: i === activeIdx ? priorityColor[ins.priority] : 'rgba(255,255,255,0.1)',
                    transition: 'background 0.2s',
                  }}
                />
              ))}
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
