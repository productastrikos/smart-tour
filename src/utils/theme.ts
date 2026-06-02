import { createTheme } from '@mui/material/styles';

const costaRicaGreen = '#00A86B';
const costaRicaBlue = '#003B8E';

export const getTheme = (mode: 'light' | 'dark') =>
  createTheme({
    palette: {
      mode,
      primary: { main: costaRicaGreen },
      secondary: { main: costaRicaBlue },
      background: {
        default: mode === 'dark' ? '#0A0E1A' : '#F4F6FA',
        paper: mode === 'dark' ? '#111827' : '#FFFFFF',
      },
      ...(mode === 'dark' && {
        text: { primary: '#E5E7EB', secondary: '#9CA3AF' },
      }),
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: { fontWeight: 700 },
      h6: { fontWeight: 600 },
    },
    shape: { borderRadius: 10 },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            ...(mode === 'dark' && {
              border: '1px solid rgba(255,255,255,0.06)',
            }),
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600 },
        },
      },
    },
  });
