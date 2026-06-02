import { useState, useMemo } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { useThemeStore } from './store/themeStore';
import { getTheme } from './utils/theme';
import MainLayout from './layouts/MainLayout';
import CommandCenterPage from './pages/commandCenter/CommandCenterPage';
import MobilityPage from './pages/mobility/MobilityPage';
import IncidentsPage from './pages/incidents/IncidentsPage';
import AnalyticsPage from './pages/analytics/AnalyticsPage';
import EventsCrowdPage from './pages/events/EventsCrowdPage';
import CCTVPage from './pages/cctv/CCTVPage';
import LoginPage from './pages/login/LoginPage';
import type { NavPage } from './types';
import './utils/i18n';

export default function App() {
  const { mode } = useThemeStore();
  const [authenticated, setAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState<NavPage>('overview');

  const theme = useMemo(() => getTheme(mode), [mode]);

  if (!authenticated) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoginPage onLogin={() => setAuthenticated(true)} />
      </ThemeProvider>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'overview':  return <CommandCenterPage />;
      case 'mobility':  return <MobilityPage />;
      case 'events':    return <EventsCrowdPage />;
      case 'cctv':      return <CCTVPage />;
      case 'incidents': return <IncidentsPage />;
      case 'analytics': return <AnalyticsPage />;
      default:          return <CommandCenterPage />;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MainLayout currentPage={currentPage} onNavigate={setCurrentPage}>
        {renderPage()}
      </MainLayout>
    </ThemeProvider>
  );
}
