import { Alert, Box, Button, Paper, Snackbar, Stack, Typography } from '@mui/material';
import { lazy, Suspense, useMemo, useState } from 'react';
import Administracion from './admin/Administracion.jsx';
import { GraficaBarras, GraficaLineas, Indicadores } from './dashboard/Dashboard.jsx';
import PanelDispositivos from './dispositivos/PanelDispositivos.jsx';
import { useSimulacion } from './dispositivos/useSimulacion.js';
import { GRADIENTE_CSS } from './escena_3d/zonas.js';
import { SUPERFICIE } from './tema.js';
import { escalarPotencia, formatoNumero, formatearPotencia } from './unidades.js';

const Casa3D = lazy(() => import('./escena_3d/Casa3D.jsx'));

/** Nombres únicos para la leyenda: si hay dos televisores, el segundo es "Televisor 2". */
function nombrarInstancias(casa) {
  const vistos = {};
  return Object.fromEntries(casa.map((d) => {
    vistos[d.nombre] = (vistos[d.nombre] ?? 0) + 1;
    return [d.uid, vistos[d.nombre] > 1 ? `${d.nombre} ${vistos[d.nombre]}` : d.nombre];
  }));
}

function LeyendaTermica({ maxKw }) {
  const maximo = escalarPotencia(maxKw);
  const medio = escalarPotencia(maxKw / 2);
  return (
    <Box
      aria-label={`Escala de carga térmica por zona, de 0 a ${formatearPotencia(maxKw)}`}
      sx={{ position: 'absolute', left: 16, bottom: 16, display: 'flex', gap: 0.75, height: 150, pointerEvents: 'none', zIndex: 1 }}
    >
      <Box sx={{ width: 10, background: GRADIENTE_CSS, border: `1px solid ${SUPERFICIE.borde}` }} />
      <Stack justifyContent="space-between" sx={{ fontSize: 11, color: SUPERFICIE.tenue, fontVariantNumeric: 'tabular-nums' }}>
        <span>{formatoNumero(maximo.valor)} {maximo.unidad}</span>
        <span>{formatoNumero(medio.valor)} {medio.unidad}</span>
        <span>0 W</span>
      </Stack>
    </Box>
  );
}

export default function App({ modo, alCambiarTema }) {
  const sim = useSimulacion();
  const [seleccionado, setSeleccionado] = useState(null);
  const [adminAbierto, setAdminAbierto] = useState(false);

  const etiquetas = useMemo(() => nombrarInstancias(sim.casa), [sim.casa]);

  // Máximo de la escala térmica: la zona más caliente, con un mínimo para no exagerar cargas pequeñas.
  const maxKw = useMemo(() => {
    const porZona = {};
    for (const d of sim.casa) porZona[d.zona] = (porZona[d.zona] ?? 0) + (sim.tasas[d.uid]?.cargaKw ?? 0);
    return Math.max(0.5, ...Object.values(porZona).map((v) => v * 1.15));
  }, [sim.casa, sim.tasas]);

  return (
    <Box data-theme={modo} sx={{ minHeight: '100vh', p: { xs: 1, md: 1.5 }, display: 'grid', gap: 1.5, gridTemplateRows: 'auto 1fr' }}>
      <Stack
        component="header" direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'flex-end' }}
        justifyContent="space-between" gap={1.5} sx={{ px: 0.5, pt: 0.5 }}
      >
        <Box>
          <Typography variant="h1">Energy-Prediccion</Typography>
          <Typography variant="body2" color="text.secondary">
            Cuánta energía gastan y cuánto calor generan los aparatos de tu hogar, zona por zona.
          </Typography>
        </Box>
        <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
          <Typography variant="body2" sx={{
            color: modo === 'light' ? '#805700' : '#FFB703',
            maxWidth: '46ch',
            borderLeft: `2px solid ${modo === 'light' ? '#805700' : '#FFB703'}`,
            pl: 1.25,
          }}>
            Los valores son estimaciones del modelo KNN con datos de fichas técnicas, no mediciones reales.
          </Typography>
          <Button variant="outlined" color="inherit" onClick={alCambiarTema} sx={{ flexShrink: 0 }}>
            Cambiar a modo {modo === 'light' ? 'oscuro' : 'claro'}
          </Button>
          <Button variant="outlined" color="inherit" onClick={() => setAdminAbierto(true)} sx={{ flexShrink: 0 }}>
            Administrar catálogo
          </Button>
        </Stack>
      </Stack>

      <Box
        component="main"
        sx={{
          display: 'grid', gap: 1.5, minHeight: 0,
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 470px' },
          gridTemplateAreas: { xs: '"casa" "lado" "panel"', lg: '"casa lado" "panel lado"' },
          gridTemplateRows: { lg: 'minmax(560px, 66vh) auto' },
        }}
      >
        <Paper sx={{ gridArea: 'casa', position: 'relative', overflow: 'hidden', minHeight: { xs: 460, lg: 0 } }}>
          <Box sx={{ position: 'absolute', top: 14, left: 16, zIndex: 1, pointerEvents: 'none', maxWidth: '40ch' }}>
            <Typography variant="h2" component="h2">Mapa térmico del hogar</Typography>
            <Typography variant="body2" color="text.secondary">
              Arrastra para girar la casa. Toca un aparato para prenderlo, apagarlo o quitarlo.
            </Typography>
          </Box>
          <LeyendaTermica maxKw={maxKw} />
          <Box sx={{ position: 'absolute', inset: 0 }}>
            <Suspense fallback={<Typography sx={{ p: 4, pt: 10 }} color="text.secondary">Cargando la casa…</Typography>}>
              <Casa3D
                casa={sim.casa} tasas={sim.tasas} etiquetas={etiquetas} entrega={sim.entrega} maxKw={maxKw}
                modo={modo}
                seleccionado={seleccionado} alSeleccionar={setSeleccionado}
                alCambiarEstado={sim.cambiarEstado} alEliminar={sim.eliminar}
              />
            </Suspense>
          </Box>
        </Paper>

        <Stack gap={1.5} sx={{ gridArea: 'lado', minWidth: 0 }}>
          <Indicadores
            totalAcumuladoKwh={sim.totalAcumuladoKwh} cargaTermicaKw={sim.cargaTermicaKw}
            minuto={sim.minuto} alReiniciar={sim.reiniciar} modo={modo}
          />
          <GraficaLineas casa={sim.casa} series={sim.series} etiquetas={etiquetas} modo={modo} />
          <GraficaBarras
            casa={sim.casa} proyeccion={sim.proyeccion} etiquetas={etiquetas}
            periodo={sim.periodo} alCambiarPeriodo={sim.setPeriodo} modo={modo}
          />
        </Stack>

        <Box sx={{ gridArea: 'panel', minWidth: 0 }}>
          <PanelDispositivos
            casa={sim.casa} tasas={sim.tasas} etiquetas={etiquetas} catalogo={sim.catalogo}
            cargandoCatalogo={sim.cargandoCatalogo} entrega={sim.entrega} seleccionado={seleccionado}
            modo={modo}
            alSeleccionar={setSeleccionado} alCambiarEstado={sim.cambiarEstado} alEliminar={sim.eliminar}
            alPedir={sim.pedir} alAbrirAdmin={() => setAdminAbierto(true)}
          />
        </Box>
      </Box>

      <Administracion
        abierto={adminAbierto} alCerrar={() => setAdminAbierto(false)}
        catalogo={sim.catalogo} alCambiarCatalogo={sim.recargarCatalogo}
      />

      <Snackbar open={Boolean(sim.error)} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Alert severity="warning" onClose={sim.limpiarError} sx={{ maxWidth: 520 }}>{sim.error}</Alert>
      </Snackbar>
    </Box>
  );
}
