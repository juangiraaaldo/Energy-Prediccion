import { CssBaseline, ThemeProvider } from '@mui/material';
import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './estilos.css';
import { crearTema } from './tema.js';

function Aplicacion() {
  const [modo, setModo] = useState(() => (
    window.localStorage.getItem('energy-prediccion-tema') === 'dark' ? 'dark' : 'light'
  ));
  const tema = useMemo(() => crearTema(modo), [modo]);

  useEffect(() => {
    window.localStorage.setItem('energy-prediccion-tema', modo);
  }, [modo]);

  return (
    <ThemeProvider theme={tema}>
      <CssBaseline />
      <App modo={modo} alCambiarTema={() => setModo((actual) => (actual === 'light' ? 'dark' : 'light'))} />
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Aplicacion />
  </StrictMode>,
);
