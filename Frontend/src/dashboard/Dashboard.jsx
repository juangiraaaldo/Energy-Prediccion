import { Box, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import { useMemo } from 'react';
import { FUENTE, FUENTE_CIFRAS, SUPERFICIE } from '../tema.js';
import { escalarEnergia, escalarPotencia, formatoNumero, formatearEnergia } from '../unidades.js';
import { crearBaseGrafica } from './highchartsTema.js';

const NOMBRE_UNIDAD = { minutos: 'minutos', dias: 'días', semanas: 'semanas', meses: 'meses' };

function Panel({ titulo, accion, children, sx }) {
  return (
    <Paper component="section" sx={{ p: 1.75, display: 'flex', flexDirection: 'column', minHeight: 0, ...sx }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 1 }}>
        <Typography variant="h2" component="h2">{titulo}</Typography>
        {accion}
      </Stack>
      {children}
    </Paper>
  );
}

const cifra = (color) => ({
  fontFamily: FUENTE_CIFRAS, fontStretch: 'condensed', fontSize: '3.5rem', lineHeight: 1, fontWeight: 400,
  color, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em',
});

export function Indicadores({ totalAcumuladoKwh, cargaTermicaKw, minuto, alReiniciar, modo }) {
  const completo = minuto >= 60;
  const energia = escalarEnergia(totalAcumuladoKwh);
  const calor = escalarPotencia(cargaTermicaKw);
  return (
    <Paper component="section" aria-label="Indicadores" sx={{ p: 0, display: 'grid', gridTemplateColumns: '1.3fr 1fr', overflow: 'hidden' }}>
      <Box sx={{ p: 1.75, borderRight: `1px solid ${SUPERFICIE.borde}` }}>
        <Typography variant="body2" color="text.secondary">Energía consumida</Typography>
        <Typography component="p" sx={cifra(modo === 'light' ? '#805700' : '#FFD500')}>
          {formatoNumero(energia.valor)}<Box component="span" sx={{ fontFamily: FUENTE, fontSize: '1rem', ml: 0.75, color: SUPERFICIE.tenue }}>{energia.unidad}</Box>
        </Typography>
        {/* Barra de la hora simulada: se llena hasta los 60 minutos */}
        <Box role="progressbar" aria-valuemin={0} aria-valuemax={60} aria-valuenow={Math.floor(minuto)} aria-label="Minutos simulados"
          sx={{ mt: 1.25, height: 4, bgcolor: SUPERFICIE.elevado }}>
          <Box sx={{ height: '100%', width: `${(Math.min(minuto, 60) / 60) * 100}%`, bgcolor: '#FFD500' }} />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
          {completo ? 'Hora completa. ' : `Minuto ${Math.floor(minuto)} de 60. `}
          <Box component="button" type="button" onClick={alReiniciar} className="enlace">Empezar de nuevo</Box>
        </Typography>
      </Box>
      <Box sx={{ p: 1.75 }}>
        <Typography variant="body2" color="text.secondary">Calor emitido ahora</Typography>
        <Typography component="p" sx={cifra(modo === 'light' ? '#014BA0' : '#96B3FF')}>
          {formatoNumero(calor.valor)}
          <Box component="span" sx={{ fontFamily: FUENTE, fontSize: '1rem', ml: 0.75, color: SUPERFICIE.tenue }}>{calor.unidad}</Box>
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>Suma de la carga térmica de todos los aparatos</Typography>
      </Box>
    </Paper>
  );
}

export function GraficaLineas({ casa, series, etiquetas, modo }) {
  const opciones = useMemo(() => {
    const baseGrafica = crearBaseGrafica(modo);
    const maximoKwh = Math.max(0, ...Object.values(series).flatMap((puntos) => puntos.map(([, kwh]) => kwh)));
    const escala = escalarEnergia(maximoKwh);
    return {
      ...baseGrafica,
      chart: { ...baseGrafica.chart, type: 'line', height: 250 },
      xAxis: { ...baseGrafica.xAxis, min: 0, max: 60, tickInterval: 10, title: { ...baseGrafica.xAxis.title, text: 'Minutos transcurridos' } },
      yAxis: { ...baseGrafica.yAxis, min: 0, title: { ...baseGrafica.yAxis.title, text: `Energía acumulada (${escala.unidad})` } },
      tooltip: { ...baseGrafica.tooltip, headerFormat: 'Minuto {point.x:.1f}<br/>', valueSuffix: ` ${escala.unidad}` },
      plotOptions: { series: { marker: { enabled: false }, lineWidth: 2, animation: false } },
      series: casa.map((d) => ({
        id: d.uid,
        name: etiquetas[d.uid],
        data: (series[d.uid] ?? []).map(([minuto, kwh]) => [minuto, kwh * escala.factor]),
      })),
    };
  }, [casa, series, etiquetas, modo]);

  return (
    <Panel titulo="Consumo en la última hora">
      {casa.length === 0
        ? <Vacio texto="Agrega o enciende dispositivos para ver cómo se acumula su consumo." />
        : <HighchartsReact highcharts={Highcharts} options={opciones} immutable />}
    </Panel>
  );
}

export function GraficaBarras({ casa, proyeccion, etiquetas, periodo, alCambiarPeriodo, modo }) {
  const datos = useMemo(() => {
    const porUid = Object.fromEntries((proyeccion?.porDispositivo ?? []).map((p) => [p.uid, p.energiaKwh]));
    return casa
      .map((d) => ({ nombre: etiquetas[d.uid], valor: porUid[d.uid] ?? 0 }))
      .sort((a, b) => b.valor - a.valor);
  }, [casa, proyeccion, etiquetas]);

  const opciones = useMemo(() => {
    const baseGrafica = crearBaseGrafica(modo);
    const maximoKwh = Math.max(0, ...datos.map((d) => d.valor));
    const escala = escalarEnergia(maximoKwh);
    return {
      ...baseGrafica,
      chart: { ...baseGrafica.chart, type: 'bar', height: Math.max(180, datos.length * 30 + 60) },
      xAxis: { ...baseGrafica.xAxis, categories: datos.map((d) => d.nombre), title: { text: undefined } },
      yAxis: { ...baseGrafica.yAxis, min: 0, title: { ...baseGrafica.yAxis.title, text: `Energía estimada (${escala.unidad})` } },
      legend: { enabled: false },
      tooltip: { ...baseGrafica.tooltip, valueSuffix: ` ${escala.unidad}` },
      plotOptions: { bar: { borderWidth: 0, borderRadius: 1, animation: false } },
      series: [{
        name: 'Energía estimada',
        data: datos.map((d, i) => ({
          y: d.valor * escala.factor,
          color: i === 0 && d.valor > 0 ? (modo === 'dark' ? '#FFB703' : '#805700') : '#5B7DCF',
        })),
      }],
    };
  }, [datos, modo]);

  const cambiar = (campo) => (e) => alCambiarPeriodo({ ...periodo, [campo]: e.target.value });
  const cantidades = { minutos: [15, 30, 60], dias: [1, 3, 7], semanas: [1, 2, 4], meses: [1, 3, 6, 12] };

  const selector = (
    <Stack direction="row" gap={1}>
      <TextField select size="small" label="Cantidad" value={periodo.cantidad} onChange={cambiar('cantidad')} sx={{ width: 92 }}>
        {cantidades[periodo.unidad].map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
      </TextField>
      <TextField
        select size="small" label="Periodo" value={periodo.unidad}
        onChange={(e) => alCambiarPeriodo({ unidad: e.target.value, cantidad: cantidades[e.target.value][0] })}
        sx={{ width: 118 }}
      >
        {Object.entries(NOMBRE_UNIDAD).map(([v, t]) => <MenuItem key={v} value={v}>{t}</MenuItem>)}
      </TextField>
    </Stack>
  );

  return (
    <Panel titulo="Quién consume más" accion={selector}>
      {casa.length === 0
        ? <Vacio texto="No hay dispositivos en la casa para comparar." />
        : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Proyección para {periodo.cantidad} {NOMBRE_UNIDAD[periodo.unidad]} con los estados actuales:{' '}
              <Box component="strong" sx={{ color: modo === 'light' ? '#805700' : '#FFD500' }}>{formatearEnergia(proyeccion?.totalKwh ?? 0)}</Box>
            </Typography>
            <HighchartsReact highcharts={Highcharts} options={opciones} immutable />
          </>
        )}
    </Panel>
  );
}

function Vacio({ texto }) {
  return <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>{texto}</Typography>;
}
