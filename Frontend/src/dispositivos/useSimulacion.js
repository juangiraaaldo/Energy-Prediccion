import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { mensajeDeError, obtenerCatalogo, predecir } from '../api/cliente.js';
import { useEntregas } from './useEntregas.js';

const CLAVE_SESION = 'energy-prediccion-simulacion';
const MINUTOS_MAXIMOS = 60;
const MUESTREO_MS = 5000;

const nuevoUid = () => crypto.randomUUID();

function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_SESION)) ?? null;
  } catch {
    return null;
  }
}

function instanciaDesde(item, estado) {
  return {
    uid: nuevoUid(),
    catalogoId: item.id,
    nombre: item.nombre,
    zona: item.zona_casa,
    esPorDefecto: item.es_por_defecto,
    estado,
  };
}

const minutosDesde = (inicio) => Math.min((Date.now() - inicio) / 60000, MINUTOS_MAXIMOS);

/**
 * Estado de la simulación del usuario: dispositivos en la casa, estimaciones
 * por minuto del modelo KNN, energía acumulada para la gráfica de 60 minutos
 * y proyección del periodo elegido. Se guarda solo durante la sesión.
 */
export function useSimulacion() {
  const sesion = useRef(leerSesion()).current;
  const [catalogo, setCatalogo] = useState([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [error, setError] = useState(null);
  const [casa, setCasa] = useState(sesion?.casa ?? null);
  const [inicio, setInicio] = useState(sesion?.inicio ?? Date.now());
  const [series, setSeries] = useState(sesion?.series ?? {});
  const [tasas, setTasas] = useState({});
  const [periodo, setPeriodo] = useState({ unidad: 'minutos', cantidad: 60 });
  const [proyeccion, setProyeccion] = useState(null);
  const [minuto, setMinuto] = useState(() => minutosDesde(inicio));

  const recargarCatalogo = useCallback(async () => {
    setCargandoCatalogo(true);
    try {
      const datos = await obtenerCatalogo();
      setCatalogo(datos);
      setCasa((actual) => {
        if (actual === null) {
          // Primera carga: la casa empieza con los dispositivos por defecto en su estado inicial.
          return datos.filter((d) => d.es_por_defecto).map((d) => instanciaDesde(d, d.estado));
        }
        // Si un administrador eliminó un electrodoméstico, sale también de la simulación.
        const ids = new Set(datos.map((d) => d.id));
        return actual.filter((d) => ids.has(d.catalogoId));
      });
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargandoCatalogo(false);
    }
  }, []);

  useEffect(() => { recargarCatalogo(); }, [recargarCatalogo]);

  useEffect(() => {
    if (casa) sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ casa, inicio, series }));
  }, [casa, inicio, series]);

  // Firma de lo que cambia la predicción: qué dispositivos hay y en qué estado.
  const firma = useMemo(() => (casa ?? []).map((d) => `${d.uid}:${d.catalogoId}:${d.estado}`).join('|'), [casa]);

  // Energía por minuto y carga térmica de cada dispositivo según su estado actual.
  useEffect(() => {
    if (!casa) return;
    if (casa.length === 0) { setTasas({}); return; }
    let vigente = true;
    predecir(casa.map((d) => ({ id: d.catalogoId, estado: d.estado })), { unidad: 'minutos', cantidad: 1 })
      .then((r) => {
        if (!vigente) return;
        setTasas(Object.fromEntries(casa.map((d, i) => [d.uid, {
          kwhPorMinuto: r.resultados[i].energia_kwh,
          cargaKw: r.resultados[i].carga_termica_kw,
          potenciaKw: r.resultados[i].potencia_kw,
        }])));
      })
      .catch((e) => vigente && setError(mensajeDeError(e)));
    return () => { vigente = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firma]);

  // Proyección del periodo elegido para la gráfica de barras.
  useEffect(() => {
    if (!casa) return;
    if (casa.length === 0) { setProyeccion(null); return; }
    let vigente = true;
    predecir(casa.map((d) => ({ id: d.catalogoId, estado: d.estado })), periodo)
      .then((r) => vigente && setProyeccion({
        porDispositivo: casa.map((d, i) => ({ uid: d.uid, energiaKwh: r.resultados[i].energia_kwh })),
        totalKwh: r.total_energia_kwh,
      }))
      .catch((e) => vigente && setError(mensajeDeError(e)));
    return () => { vigente = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firma, periodo]);

  // Acumulación progresiva de kWh para la gráfica de líneas (hasta 60 minutos).
  const casaRef = useRef(casa);
  const tasasRef = useRef(tasas);
  casaRef.current = casa;
  tasasRef.current = tasas;

  useEffect(() => {
    const tick = () => {
      const ahora = Number(minutosDesde(inicio).toFixed(2));
      setMinuto(ahora);
      setSeries((previas) => {
        const siguientes = {};
        for (const d of casaRef.current ?? []) {
          const puntos = previas[d.uid] ?? [[ahora, 0]];
          const [m0, k0] = puntos[puntos.length - 1];
          if (ahora <= m0) { siguientes[d.uid] = puntos; continue; }
          const tasa = tasasRef.current[d.uid]?.kwhPorMinuto ?? 0;
          siguientes[d.uid] = [...puntos, [ahora, k0 + tasa * (ahora - m0)]];
        }
        return siguientes; // los dispositivos eliminados salen del cálculo (RF-03)
      });
    };
    tick();
    const intervalo = setInterval(tick, MUESTREO_MS);
    return () => clearInterval(intervalo);
  }, [inicio]);

  const cambiarEstado = useCallback((uid, estado) => {
    setCasa((actual) => actual.map((d) => (d.uid === uid ? { ...d, estado } : d)));
  }, []);

  const eliminar = useCallback((uid) => {
    // RN-02: los dispositivos por defecto no se eliminan.
    setCasa((actual) => actual.filter((d) => d.uid !== uid || d.esPorDefecto));
  }, []);

  const entregar = useCallback((item) => {
    // RF-02: al ubicarse inicia Prendido o Apagado/Conectado.
    const estado = item.estado === 'Prendido' ? 'Prendido' : 'Apagado/Conectado';
    setCasa((actual) => [...(actual ?? []), instanciaDesde(item, estado)]);
  }, []);

  const { entrega, pedir } = useEntregas(entregar);

  const reiniciar = useCallback(() => {
    sessionStorage.removeItem(CLAVE_SESION);
    setSeries({});
    setInicio(Date.now());
    setCasa(catalogo.filter((d) => d.es_por_defecto).map((d) => instanciaDesde(d, d.estado)));
  }, [catalogo]);

  const totalAcumuladoKwh = useMemo(
    () => Object.values(series).reduce((suma, puntos) => suma + (puntos.at(-1)?.[1] ?? 0), 0),
    [series],
  );
  const cargaTermicaKw = useMemo(
    () => (casa ?? []).reduce((suma, d) => suma + (tasas[d.uid]?.cargaKw ?? 0), 0),
    [casa, tasas],
  );

  return {
    catalogo, cargandoCatalogo, recargarCatalogo,
    casa: casa ?? [], tasas, series, minuto, totalAcumuladoKwh, cargaTermicaKw,
    periodo, setPeriodo, proyeccion,
    cambiarEstado, eliminar, pedir, entrega, reiniciar,
    error, limpiarError: () => setError(null),
  };
}
