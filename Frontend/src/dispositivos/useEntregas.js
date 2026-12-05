import { useCallback, useEffect, useReducer, useRef } from 'react';

// Duraciones de cada fase de la entrega (ms).
export const DURACION = {
  en_camino: 7000,
  descargando: 1500,
  repartiendo: 6000, // por paquete: la persona va a la zona y regresa a la entrada
  regresando: 5000,
};

const inicial = { fase: 'inactivo', inicioFase: 0, cargamento: [], indice: 0, proximoViaje: [] };

function reductor(estado, accion) {
  const ahora = Date.now();
  switch (accion.tipo) {
    case 'pedir':
      // RN-03: mientras el camión viene o sigue entregando, lo pedido se suma al mismo camión.
      // Solo cuando ya se va, el pedido espera el siguiente viaje.
      if (estado.fase === 'inactivo') {
        return { ...estado, fase: 'en_camino', inicioFase: ahora, cargamento: accion.items, indice: 0 };
      }
      if (['en_camino', 'descargando', 'repartiendo'].includes(estado.fase)) {
        return { ...estado, cargamento: [...estado.cargamento, ...accion.items] };
      }
      return { ...estado, proximoViaje: [...estado.proximoViaje, ...accion.items] };
    case 'llegar':
      return { ...estado, fase: 'descargando', inicioFase: ahora };
    case 'repartir':
      return { ...estado, fase: 'repartiendo', inicioFase: ahora, indice: accion.indice };
    case 'regresar':
      return { ...estado, fase: 'regresando', inicioFase: ahora };
    case 'terminar':
      if (estado.proximoViaje.length > 0) {
        return { ...inicial, fase: 'en_camino', inicioFase: ahora, cargamento: estado.proximoViaje };
      }
      return inicial;
    default:
      return estado;
  }
}

/**
 * Coordina el camión y la persona simulada (RF-02). Cuando la persona deja un
 * paquete en su zona se llama a alEntregar con el ítem del catálogo.
 */
export function useEntregas(alEntregar) {
  const [entrega, despachar] = useReducer(reductor, inicial);
  const alEntregarRef = useRef(alEntregar);
  alEntregarRef.current = alEntregar;
  // El cargamento puede crecer mientras corre un temporizador: se lee siempre el más reciente.
  const entregaRef = useRef(entrega);
  entregaRef.current = entrega;

  useEffect(() => {
    const { fase, indice } = entrega;
    const temporizadores = [];
    const programar = (ms, fn) => temporizadores.push(setTimeout(fn, ms));

    if (fase === 'en_camino') programar(DURACION.en_camino, () => despachar({ tipo: 'llegar' }));
    if (fase === 'descargando') programar(DURACION.descargando, () => despachar({ tipo: 'repartir', indice: 0 }));
    if (fase === 'repartiendo') {
      programar(DURACION.repartiendo / 2, () => alEntregarRef.current(entregaRef.current.cargamento[indice]));
      programar(DURACION.repartiendo, () => despachar(
        indice + 1 < entregaRef.current.cargamento.length
          ? { tipo: 'repartir', indice: indice + 1 } : { tipo: 'regresar' },
      ));
    }
    if (fase === 'regresando') programar(DURACION.regresando, () => despachar({ tipo: 'terminar' }));
    return () => temporizadores.forEach(clearTimeout);
    // El cargamento crece durante 'en_camino' sin reiniciar el temporizador del viaje.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entrega.fase, entrega.indice, entrega.inicioFase]);

  const pedir = useCallback((items) => despachar({ tipo: 'pedir', items }), []);
  return { entrega, pedir };
}
