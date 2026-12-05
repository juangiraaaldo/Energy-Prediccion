import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { DURACION } from '../dispositivos/useEntregas.js';
import { CALLE_X, ENTRADA, VESTIBULO, ZONAS, posicionEnZona } from './zonas.js';

const suavizar = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const progreso = (entrega) => Math.min((Date.now() - entrega.inicioFase) / DURACION[entrega.fase], 1);
const Z_PARQUEO = ENTRADA[2];
const X_CARRIL = CALLE_X - 0.35;
const PUNTO_SALA = [4.5, 0, 0.3]; // punto libre de la sala, lejos del sofá

/** Camión de reparto: llega por la calle, se detiene frente a la puerta y se va (RF-02). */
export function Camion({ entrega }) {
  const grupo = useRef();
  useFrame(() => {
    const g = grupo.current;
    if (!g) return;
    const { fase } = entrega;
    g.visible = fase !== 'inactivo';
    if (fase === 'en_camino') g.position.z = -45 + (Z_PARQUEO + 45) * suavizar(progreso(entrega));
    else if (fase === 'regresando') g.position.z = Z_PARQUEO + 48 * suavizar(progreso(entrega));
    else g.position.z = Z_PARQUEO;
  });

  const pendientes = entrega.fase === 'descargando' ? entrega.cargamento.length
    : entrega.fase === 'repartiendo' ? entrega.cargamento.length - entrega.indice - 1 : 0;

  return (
    <>
      {/* El frente del camión (+x local) apunta hacia +z: avanza por la calle */}
      <group ref={grupo} position={[X_CARRIL, -0.12, Z_PARQUEO]} rotation={[0, -Math.PI / 2, 0]} visible={false}>
        <mesh position={[-1.0, 1.15, 0]} castShadow>
          <boxGeometry args={[3.0, 1.8, 1.5]} />
          <meshStandardMaterial color="#FFD500" roughness={0.55} />
        </mesh>
        <mesh position={[1.25, 0.85, 0]} castShadow>
          <boxGeometry args={[1.3, 1.25, 1.46]} />
          <meshStandardMaterial color="#FFD500" roughness={0.5} />
        </mesh>
        <mesh position={[1.62, 1.1, 0]}>
          <boxGeometry args={[0.6, 0.5, 1.3]} />
          <meshStandardMaterial color="#543800" roughness={0.2} />
        </mesh>
        <mesh position={[-1.0, 0.3, 0]}>
          <boxGeometry args={[3.0, 0.12, 1.42]} />
          <meshStandardMaterial color="#9E6B00" />
        </mesh>
        {[-2.0, -0.5, 1.3].map((x) => [-0.72, 0.72].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.18, 18]} />
            <meshStandardMaterial color="#9E6B00" />
          </mesh>
        )))}
      </group>
      {/* Paquetes que esperan en la entrada */}
      {Array.from({ length: Math.max(pendientes, 0) }, (_, i) => (
        <mesh key={i} castShadow position={[ENTRADA[0] + 0.7 + Math.floor(i / 3) * 0.4, 0.15 + (i % 3 === 2 ? 0.34 : 0), ENTRADA[2] + 1.0 + (i % 2) * 0.38]}>
          <boxGeometry args={[0.32, 0.32, 0.32]} />
          <meshStandardMaterial color="#FFB703" />
        </mesh>
      ))}
    </>
  );
}

/** Recorrido entrada → sala → vano de la zona → puesto del aparato. */
function construirRecorrido(zona, destino) {
  const puntos = [ENTRADA, VESTIBULO, PUNTO_SALA];
  const p = ZONAS[zona]?.puerta;
  if (p) {
    const [px, pz] = p;
    const enMuroVertical = px === -3;
    puntos.push(enMuroVertical ? [px + 0.6, 0, pz] : [px, 0, pz + 0.6]);
    puntos.push(enMuroVertical ? [px - 0.6, 0, pz] : [px, 0, pz - 0.6]);
  }
  puntos.push([destino[0] + 0.45, 0, destino[2] + 0.45]);
  const costos = puntos.slice(1).map((q, i) => Math.hypot(q[0] - puntos[i][0], q[2] - puntos[i][2]) + 0.001);
  return { puntos, costos, total: costos.reduce((a, b) => a + b, 0) };
}

function puntoEn({ puntos, costos, total }, t) {
  let restante = t * total;
  for (let i = 0; i < costos.length; i += 1) {
    if (restante <= costos[i] || i === costos.length - 1) {
      const f = Math.min(restante / costos[i], 1);
      const a = puntos[i];
      const b = puntos[i + 1];
      return { pos: [a[0] + (b[0] - a[0]) * f, 0, a[2] + (b[2] - a[2]) * f], desde: a, hacia: b };
    }
    restante -= costos[i];
  }
  return { pos: puntos.at(-1), desde: puntos.at(-2), hacia: puntos.at(-1) };
}

/** Persona simulada: recoge cada paquete en la entrada y lo lleva a su zona (RN-03). */
export function Repartidor({ entrega, conteoPorZona }) {
  const grupo = useRef();
  const caja = useRef();
  const fijado = useRef({ clave: null, recorrido: null });

  // El destino se fija al recoger el paquete: no cambia cuando el aparato ya quedó en su zona.
  if (fijado.current.clave !== entrega.inicioFase) {
    const zona = entrega.cargamento[entrega.indice]?.zona_casa ?? 'sala';
    fijado.current = {
      clave: entrega.inicioFase,
      recorrido: construirRecorrido(zona, posicionEnZona(zona, conteoPorZona[zona] ?? 0)),
    };
  }

  useFrame(() => {
    const g = grupo.current;
    if (!g) return;
    const activo = entrega.fase === 'repartiendo';
    g.visible = activo || entrega.fase === 'descargando';
    if (!activo) {
      g.position.set(ENTRADA[0] + 0.3, 0, ENTRADA[2] - 0.6);
      g.rotation.set(0, Math.PI, 0);
      if (caja.current) caja.current.visible = false;
      return;
    }
    const p = progreso(entrega);
    const ida = p < 0.5;
    const t = suavizar(ida ? p * 2 : (1 - p) * 2);
    const { pos, desde, hacia } = puntoEn(fijado.current.recorrido, t);
    g.position.set(pos[0], Math.abs(Math.sin(Date.now() / 95)) * 0.05, pos[2]);
    const objetivo = ida ? hacia : desde;
    if (Math.hypot(objetivo[0] - pos[0], objetivo[2] - pos[2]) > 0.01) g.lookAt(objetivo[0], g.position.y, objetivo[2]);
    if (caja.current) caja.current.visible = ida;
  });

  return (
    <group ref={grupo} visible={false}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <capsuleGeometry args={[0.17, 0.55, 4, 12]} />
        <meshStandardMaterial color="#FFD500" emissive="#FFB703" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 1.06, 0]} castShadow>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="#FFD500" emissive="#FFB703" emissiveIntensity={0.25} />
      </mesh>
      <mesh ref={caja} position={[0, 0.7, 0.28]} castShadow>
        <boxGeometry args={[0.32, 0.32, 0.32]} />
        <meshStandardMaterial color="#FFB703" />
      </mesh>
    </group>
  );
}
