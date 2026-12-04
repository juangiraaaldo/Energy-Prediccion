import { Color } from 'three';

// Planta de la casa (un piso, vista en corte). x de -6 a 6, z de -5 a 5.
// La entrada está en el muro derecho de la sala (x = 6), frente a la calle.
export const PLANTA = { x0: -6, x1: 6, z0: -5, z1: 5 };
export const ALTO_MURO = 1.5;
export const GROSOR = 0.18;

// `puerta`: punto del vano por el que el repartidor entra a la zona desde la sala.
export const ZONAS = {
  habitacion: { nombre: 'Habitación', x0: -6, x1: -3, z0: -5, z1: 1, puerta: [-3, 0] },
  estudio: { nombre: 'Estudio', x0: -3, x1: 0, z0: -5, z1: -1, puerta: [-1.5, -1] },
  cocina: { nombre: 'Cocina', x0: 0, x1: 6, z0: -5, z1: -1, puerta: [2, -1] },
  lavanderia: { nombre: 'Lavandería', x0: -6, x1: -3, z0: 1, z1: 5, puerta: [-3, 3.5] },
  // La sala no tiene muro propio al fondo: su letrero va sobre el piso, junto al sofá.
  sala: { nombre: 'Sala', x0: -3, x1: 6, z0: -1, z1: 5, puerta: null, etiqueta: [-1.6, 3.0] },
};

export const PUERTA_PRINCIPAL = { z0: 2.1, z1: 3.5 };
const zPuerta = (PUERTA_PRINCIPAL.z0 + PUERTA_PRINCIPAL.z1) / 2;
export const ENTRADA = [7.0, 0, zPuerta];
export const VESTIBULO = [5.2, 0, zPuerta];
export const CALLE_X = 10.2;

// Huecos reservados para muebles: los aparatos no se ubican encima.
// Rectángulos [x0, x1, z0, z1] en coordenadas de la casa.
export const MUEBLES = {
  habitacion: [[-5.8, -3.6, -4.8, -2.2]],
  estudio: [[-2.8, -0.9, -4.8, -3.9]],
  cocina: [[1.2, 4.2, -3.2, -2.3], [0.2, 5.8, -4.8, -4.3]],
  lavanderia: [],
  sala: [[0.2, 3.4, 1.8, 4.2]],
};

const libre = (zona, x, z) => !MUEBLES[zona].some(([a, b, c, d]) => x > a - 0.45 && x < b + 0.45 && z > c - 0.45 && z < d + 0.45);

/**
 * Puestos disponibles en una zona: cuadrícula cada 0.9 unidades que evita muebles y
 * muros. Los aparatos ocupan los puestos en orden, así cada uno conserva su lugar.
 */
const cachePuestos = {};
function puestos(zona) {
  if (cachePuestos[zona]) return cachePuestos[zona];
  const z = ZONAS[zona];
  const lista = [];
  for (let zz = z.z0 + 0.7; zz <= z.z1 - 0.6; zz += 0.9) {
    for (let xx = z.x0 + 0.7; xx <= z.x1 - 0.6; xx += 0.9) {
      const cercaPuerta = zona === 'sala' && xx > 4.6 && zz > 1.6 && zz < 4;
      if (libre(zona, xx, zz) && !cercaPuerta) lista.push([xx, zz]);
    }
  }
  cachePuestos[zona] = lista;
  return lista;
}

export function posicionEnZona(zona, indice) {
  const lista = puestos(ZONAS[zona] ? zona : 'sala');
  const [x, z] = lista[indice % lista.length];
  // Si una zona se llena, los siguientes se apilan un poco desplazados.
  const vuelta = Math.floor(indice / lista.length);
  return [x + vuelta * 0.2, 0, z + vuelta * 0.2];
}

// Escala térmica de frío a caliente en bandas: cada banda es un color exacto de la paleta
// oficial. Mezclar azules con amarillos produciría grises y rosados fuera de la identidad.
const HEX = ['#00003D', '#00276C', '#014BA0', '#5B7DCF', '#9E6B00', '#FFB703', '#FFD500', '#FFF01F'];
const PARADAS = HEX.map((c) => new Color(c));
const paso = 100 / HEX.length;
export const GRADIENTE_CSS = `linear-gradient(to top, ${HEX.map((c, i) => `${c} ${i * paso}% ${(i + 1) * paso}%`).join(', ')})`;

export function colorTermico(t) {
  const i = Math.min(Math.floor(Math.min(Math.max(t, 0), 1) * HEX.length), HEX.length - 1);
  return PARADAS[i].clone();
}
