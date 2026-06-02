import React from 'react';
import { Box, Tooltip, Typography, IconButton } from '@mui/material';
import { FiSun, FiMoon, FiGlobe } from 'react-icons/fi';
import { MdDashboard, MdDirectionsBus, MdWarning, MdBarChart, MdEvent } from 'react-icons/md';
import { FaVideo } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '../store/themeStore';
import { useLanguageStore } from '../store/languageStore';
import { useTranslation } from 'react-i18next';
import type { NavPage } from '../types';

const NAV: { key: NavPage; icon: React.ReactNode; badge?: number; accent?: string }[] = [
  { key: 'overview',  icon: <MdDashboard size={18} /> },
  { key: 'mobility',  icon: <MdDirectionsBus size={18} /> },
  { key: 'events',    icon: <MdEvent size={18} />,    badge: 4, accent: '#F97316' },
  { key: 'cctv',      icon: <FaVideo size={15} />,              accent: '#8B5CF6' },
  { key: 'incidents', icon: <MdWarning size={18} />,  badge: 7, accent: '#EF4444' },
  { key: 'analytics', icon: <MdBarChart size={18} /> },
];

interface Props {
  children: React.ReactNode;
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
}

export default function MainLayout({ children, currentPage, onNavigate }: Props) {
  const { mode, toggleTheme } = useThemeStore();
  const { language, toggleLanguage } = useLanguageStore();
  const { t } = useTranslation();
  const isDark = mode === 'dark';

  return (
    <Box
      sx={{
        height: '100vh', width: '100vw', overflow: 'hidden',
        position: 'relative',
        bgcolor: isDark ? '#0A0E1A' : '#EDF2F7',
        transition: 'background-color 0.3s ease',
      }}
    >
      {/* ── Floating vertical nav bar ───────────────────── */}
      <Box
        className="glass-dark"
        sx={{
          position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
          zIndex: 1000, borderRadius: '14px', py: 1, px: 0.75,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5,
          border: '1px solid rgba(0,168,107,0.2)',
        }}
      >
        {/* Logo mark */}
        <Box sx={{
          width: 30, height: 30, borderRadius: '8px', mb: 0.5,
          background: 'linear-gradient(135deg, #00A86B, #003B8E)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 14px rgba(0,168,107,0.4)',
        }}>
          <Typography sx={{ color: '#fff', fontWeight: 900, fontSize: 9 }}>CR</Typography>
        </Box>

        <Box sx={{ width: 24, height: 1, bgcolor: 'rgba(255,255,255,0.08)', mb: 0.5 }} />

        {/* Nav items */}
        {NAV.map(({ key, icon, badge, accent = '#00A86B' }) => {
          const active = currentPage === key;
          return (
            <Tooltip key={key} title={t(`nav.${key}`, key)} placement="right" arrow>
              <Box sx={{ position: 'relative' }}>
                <IconButton
                  size="small"
                  onClick={() => onNavigate(key)}
                  sx={{
                    width: 34, height: 34, borderRadius: '9px',
                    bgcolor: active ? `${accent}22` : 'transparent',
                    color: active ? accent : '#6B7280',
                    border: active ? `1px solid ${accent}50` : '1px solid transparent',
                    boxShadow: active ? `0 0 8px ${accent}30` : 'none',
                    transition: 'all 0.15s',
                    '&:hover': {
                      bgcolor: `${accent}18`,
                      color: accent,
                      border: `1px solid ${accent}30`,
                    },
                  }}
                >
                  {icon}
                </IconButton>
                {badge && (
                  <Box sx={{
                    position: 'absolute', top: 3, right: 3,
                    width: 7, height: 7, borderRadius: '50%',
                    bgcolor: accent,
                    border: '1px solid rgba(10,14,26,0.8)',
                    boxShadow: `0 0 4px ${accent}`,
                  }} />
                )}
              </Box>
            </Tooltip>
          );
        })}

        <Box sx={{ width: 24, height: 1, bgcolor: 'rgba(255,255,255,0.08)', my: 0.5 }} />

        {/* Theme toggle */}
        <Tooltip title={isDark ? t('common.lightMode', 'Light mode') : t('common.darkMode', 'Dark mode')} placement="right" arrow>
          <IconButton
            size="small"
            onClick={toggleTheme}
            sx={{
              width: 34, height: 34, borderRadius: '9px', color: '#6B7280',
              transition: 'all 0.15s',
              '&:hover': { color: '#00A86B', bgcolor: 'rgba(0,168,107,0.1)' },
            }}
          >
            {isDark ? <FiSun size={15} /> : <FiMoon size={15} />}
          </IconButton>
        </Tooltip>

        {/* Language toggle */}
        <Tooltip title={language === 'en' ? 'Español' : 'English'} placement="right" arrow>
          <IconButton
            size="small"
            onClick={toggleLanguage}
            sx={{
              width: 34, height: 34, borderRadius: '9px', color: '#6B7280',
              transition: 'all 0.15s',
              '&:hover': { color: '#00A86B', bgcolor: 'rgba(0,168,107,0.1)' },
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <FiGlobe size={13} />
              <Typography sx={{ fontSize: 7, fontWeight: 800, color: 'inherit', lineHeight: 1, mt: 0.2 }}>
                {language.toUpperCase()}
              </Typography>
            </Box>
          </IconButton>
        </Tooltip>
      </Box>

      {/* ── Page content ──────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            paddingLeft: currentPage === 'overview' ? 0 : 64,
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </Box>
  );
}
