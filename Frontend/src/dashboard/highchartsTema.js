import { COLORES_SERIES, FUENTE, SUPERFICIE } from '../tema.js';

const ejes = {
  lineColor: SUPERFICIE.borde,
  tickColor: SUPERFICIE.borde,
  gridLineColor: '#26282C',
  labels: { style: { color: SUPERFICIE.tenue, fontSize: '11px' } },
  title: { style: { color: SUPERFICIE.tenue, fontSize: '11px', fontWeight: 'normal' } },
};

/** Opciones base para que Highcharts siga la identidad visual de la constitución. */
export const baseGrafica = {
  chart: {
    backgroundColor: 'transparent',
    style: { fontFamily: FUENTE },
    spacing: [8, 4, 8, 4],
    animation: false,
  },
  colors: COLORES_SERIES,
  title: { text: undefined },
  credits: { enabled: false },
  accessibility: { enabled: false },
  xAxis: ejes,
  yAxis: ejes,
  legend: {
    itemStyle: { color: SUPERFICIE.texto, fontWeight: 'normal', fontSize: '11px' },
    itemHoverStyle: { color: '#FFF01F' },
    itemHiddenStyle: { color: '#55585E' },
  },
  tooltip: {
    backgroundColor: SUPERFICIE.elevado,
    borderColor: SUPERFICIE.borde,
    style: { color: SUPERFICIE.texto },
    valueDecimals: 4,
  },
};
