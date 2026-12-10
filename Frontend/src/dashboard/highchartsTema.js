import { FUENTE, SERIES, SUPERFICIES } from '../tema.js';

/** Opciones base para que Highcharts siga la identidad visual de la constitución. */
export function crearBaseGrafica(modo) {
  const superficie = SUPERFICIES[modo];
  const ejes = {
    lineColor: superficie.borde,
    tickColor: superficie.borde,
    gridLineColor: modo === 'dark' ? '#26282C' : '#E0E4EA',
    labels: { style: { color: superficie.tenue, fontSize: '11px' } },
    title: { style: { color: superficie.tenue, fontSize: '11px', fontWeight: 'normal' } },
  };

  return {
    chart: {
      backgroundColor: 'transparent',
      style: { fontFamily: FUENTE },
      spacing: [8, 4, 8, 4],
      animation: false,
    },
    colors: SERIES[modo],
    title: { text: undefined },
    credits: { enabled: false },
    accessibility: { enabled: false },
    xAxis: ejes,
    yAxis: ejes,
    legend: {
      itemStyle: { color: superficie.texto, fontWeight: 'normal', fontSize: '11px' },
      itemHoverStyle: { color: modo === 'dark' ? '#FFF01F' : '#805700' },
      itemHiddenStyle: { color: superficie.tenue },
    },
    tooltip: {
      backgroundColor: superficie.elevado,
      borderColor: superficie.borde,
      style: { color: superficie.texto },
      valueDecimals: 4,
    },
  };
}
