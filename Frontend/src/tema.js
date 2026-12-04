import { createTheme } from '@mui/material/styles';

// Paleta oficial de CONSTITUTION.md (sección 1.3).
export const AZULES = ['#00003D', '#00276C', '#014BA0', '#5B7DCF', '#96B3FF'];
export const AMARILLOS = ['#FFF01F', '#FFD500', '#FFB703', '#9E6B00', '#543800'];

export const SUPERFICIE = {
  fondo: '#000000',
  panel: '#17181B',
  elevado: '#222428',
  borde: '#34373D',
  texto: '#ECECEA',
  tenue: '#9A9DA3',
};

// Colores de series: alterna amarillos y azules para que líneas vecinas se distingan.
export const COLORES_SERIES = ['#FFD500', '#96B3FF', '#FFB703', '#5B7DCF', '#FFF01F', '#014BA0', '#9E6B00'];

export const COLOR_ESTADO = {
  Prendido: '#FFD500',
  'Apagado/Conectado': '#5B7DCF',
  'Apagado/Desconectado': '#55585E',
};

// Bahnschrift es la tipografía DIN del sistema en Windows: la de los medidores y tableros eléctricos.
export const FUENTE = '"Bahnschrift", "DIN Alternate", "Barlow", "Segoe UI", system-ui, sans-serif';
// Versión condensada para cifras grandes, como en los visores de los medidores.
export const FUENTE_CIFRAS = '"Bahnschrift Condensed", "Bahnschrift SemiCondensed", "DIN Condensed", "Barlow Condensed", "Arial Narrow", sans-serif';

export const tema = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#FFD500', contrastText: '#000000' },
    secondary: { main: '#5B7DCF' },
    info: { main: '#96B3FF' },
    warning: { main: '#FFB703' },
    error: { main: '#FFB703' },
    background: { default: SUPERFICIE.fondo, paper: SUPERFICIE.panel },
    text: { primary: SUPERFICIE.texto, secondary: SUPERFICIE.tenue },
    divider: SUPERFICIE.borde,
  },
  typography: {
    fontFamily: FUENTE,
    h1: { fontSize: '1.375rem', fontWeight: 600, letterSpacing: '0.01em' },
    h2: { fontSize: '1rem', fontWeight: 600 },
    h3: { fontSize: '0.875rem', fontWeight: 600, color: SUPERFICIE.tenue },
    body1: { fontSize: '0.9375rem', lineHeight: 1.5 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.45 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 3 },
  components: {
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none', border: `1px solid ${SUPERFICIE.borde}` } },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiAlert: {
      styleOverrides: {
        root: { border: '1px solid currentColor', backgroundColor: SUPERFICIE.elevado },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        '*:focus-visible': { outline: '2px solid #FFF01F', outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': {
          '*': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
  },
});
