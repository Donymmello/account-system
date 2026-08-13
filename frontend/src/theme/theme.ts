import { createTheme } from '@mui/material/styles'

/**
 * Paleta pensada para um produto de contabilidade: azul-petróleo sóbrio
 * como cor primária (confiança, não é o roxo/indigo padrão de IA), verde
 * e vermelho semânticos claros para saldo positivo/negativo, cantos
 * discretos (não "rounded-2xl" por todo o lado).
 */
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0F4C5C',
      dark: '#0A3540',
      light: '#3D7383',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#B8873C',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#1E7B45',
    },
    error: {
      main: '#B3261E',
    },
    warning: {
      main: '#B8873C',
    },
    background: {
      default: '#F5F6F7',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A2226',
      secondary: '#5A6B72',
    },
    divider: '#E1E5E7',
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '1.75rem', fontWeight: 600 },
    h2: { fontSize: '1.375rem', fontWeight: 600 },
    h3: { fontSize: '1.125rem', fontWeight: 600 },
    body1: { fontSize: '0.9375rem' },
    body2: { fontSize: '0.8125rem' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { boxShadow: 'none', borderBottom: '1px solid #E1E5E7' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 600, color: '#5A6B72', fontSize: '0.8125rem' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
  },
})
