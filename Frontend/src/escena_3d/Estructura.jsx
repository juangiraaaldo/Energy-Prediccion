// Estructura de la casa en corte: piso, muros con vanos, muebles y entorno.
import { Grid } from '@react-three/drei';
import { ALTO_MURO, CALLE_X, GROSOR, PLANTA, PUERTA_PRINCIPAL } from './zonas.js';

const MURO = '#014BA0';
const BORDE_MURO = '#96B3FF';
const MUEBLE = '#5B7DCF';
const MUEBLE_OSCURO = '#00276C';

function Caja({ desde, hasta, color, sombra = true, ...resto }) {
  const tam = [hasta[0] - desde[0], hasta[1] - desde[1], hasta[2] - desde[2]];
  const centro = [(desde[0] + hasta[0]) / 2, (desde[1] + hasta[1]) / 2, (desde[2] + hasta[2]) / 2];
  return (
    <mesh position={centro} castShadow={sombra} receiveShadow {...resto}>
      <boxGeometry args={tam} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  );
}

/** Muro recto entre dos puntos de la planta, con remate claro arriba como en un corte. */
function Muro({ a, b }) {
  const [x0, z0] = a;
  const [x1, z1] = b;
  const g = GROSOR / 2;
  const desde = [Math.min(x0, x1) - g, 0, Math.min(z0, z1) - g];
  const hasta = [Math.max(x0, x1) + g, ALTO_MURO, Math.max(z0, z1) + g];
  return (
    <>
      <Caja desde={desde} hasta={hasta} color={MURO} />
      <mesh position={[(desde[0] + hasta[0]) / 2, ALTO_MURO + 0.01, (desde[2] + hasta[2]) / 2]}>
        <boxGeometry args={[hasta[0] - desde[0], 0.02, hasta[2] - desde[2]]} />
        <meshBasicMaterial color={BORDE_MURO} />
      </mesh>
    </>
  );
}

// Tramos de muro [desde, hasta]; los vanos quedan entre tramos.
const MUROS = [
  // Exteriores
  [[-6, -5], [6, -5]], [[-6, -5], [-6, 5]], [[-6, 5], [6, 5]],
  [[6, -5], [6, PUERTA_PRINCIPAL.z0]], [[6, PUERTA_PRINCIPAL.z1], [6, 5]],
  // Interiores
  [[-3, -5], [-3, -0.5]], [[-3, 0.5], [-3, 3]], [[-3, 4], [-3, 5]],
  [[-6, 1], [-3, 1]],
  [[-3, -1], [-2, -1]], [[-1, -1], [1, -1]], [[3, -1], [6, -1]],
  [[0, -5], [0, -1]],
];

export function Casa() {
  return (
    <group>
      {/* Placa de piso */}
      <Caja desde={[PLANTA.x0 - 0.1, -0.12, PLANTA.z0 - 0.1]} hasta={[PLANTA.x1 + 0.1, 0, PLANTA.z1 + 0.1]} color="#00003D" sombra={false} />
      {MUROS.map(([a, b]) => <Muro key={`${a}${b}`} a={a} b={b} />)}
      {/* Puerta principal abierta hacia afuera */}
      <mesh position={[6.55, 0.95, PUERTA_PRINCIPAL.z0 + 0.05]} rotation={[0, -Math.PI / 2.6, 0]} castShadow>
        <boxGeometry args={[1.25, 1.9, 0.07]} />
        <meshStandardMaterial color={MUEBLE} />
      </mesh>
      <Muebles />
    </group>
  );
}

function Muebles() {
  return (
    <group>
      {/* Habitación: cama doble */}
      <Caja desde={[-5.8, 0, -4.8]} hasta={[-3.6, 0.35, -2.2]} color={MUEBLE_OSCURO} />
      <Caja desde={[-5.75, 0.35, -4.4]} hasta={[-3.65, 0.5, -2.25]} color={MUEBLE} />
      <Caja desde={[-5.6, 0.5, -4.75]} hasta={[-4.8, 0.62, -4.45]} color="#5B7DCF" />
      <Caja desde={[-4.6, 0.5, -4.75]} hasta={[-3.8, 0.62, -4.45]} color="#5B7DCF" />
      <Caja desde={[-5.8, 0, -4.95]} hasta={[-3.6, 0.9, -4.8]} color={MUEBLE_OSCURO} />

      {/* Estudio: escritorio y silla */}
      <Caja desde={[-2.8, 0.7, -4.8]} hasta={[-0.9, 0.78, -3.9]} color={MUEBLE} />
      <Caja desde={[-2.75, 0, -4.75]} hasta={[-2.65, 0.7, -3.95]} color={MUEBLE_OSCURO} />
      <Caja desde={[-1.05, 0, -4.75]} hasta={[-0.95, 0.7, -3.95]} color={MUEBLE_OSCURO} />
      <Caja desde={[-2.1, 0.38, -3.7]} hasta={[-1.6, 0.46, -3.2]} color={MUEBLE_OSCURO} />
      <Caja desde={[-2.1, 0.46, -3.25]} hasta={[-1.6, 0.95, -3.18]} color={MUEBLE_OSCURO} />
      <Caja desde={[-1.9, 0, -3.5]} hasta={[-1.8, 0.38, -3.4]} color={MUEBLE_OSCURO} />

      {/* Cocina: mesón contra el muro e isla */}
      <Caja desde={[0.2, 0, -4.8]} hasta={[5.8, 0.85, -4.3]} color={MUEBLE_OSCURO} />
      <Caja desde={[0.2, 0.85, -4.8]} hasta={[5.8, 0.9, -4.3]} color="#5B7DCF" />
      <Caja desde={[1.2, 0, -3.2]} hasta={[4.2, 0.85, -2.3]} color={MUEBLE_OSCURO} />
      <Caja desde={[1.15, 0.85, -3.25]} hasta={[4.25, 0.9, -2.25]} color="#5B7DCF" />

      {/* Sala: tapete y sofá en L */}
      <Caja desde={[0.4, 0, 1.6]} hasta={[3.6, 0.03, 4.0]} color="#00276C" sombra={false} />
      <Caja desde={[0.2, 0, 3.6]} hasta={[3.4, 0.4, 4.2]} color={MUEBLE} />
      <Caja desde={[0.2, 0.4, 3.95]} hasta={[3.4, 0.85, 4.2]} color={MUEBLE} />
      <Caja desde={[0.2, 0, 1.8]} hasta={[0.8, 0.4, 3.6]} color={MUEBLE} />
      <Caja desde={[0.2, 0.4, 1.8]} hasta={[0.45, 0.85, 3.6]} color={MUEBLE} />
      <Caja desde={[1.6, 0, 2.4]} hasta={[2.8, 0.3, 3.0]} color={MUEBLE_OSCURO} />
    </group>
  );
}

/** Suelo con cuadrícula, andén hasta la puerta y calle por donde llega el camión. */
export function Entorno({ modo }) {
  const zPuerta = (PUERTA_PRINCIPAL.z0 + PUERTA_PRINCIPAL.z1) / 2;
  return (
    <group>
      <Grid
        position={[0, -0.13, 0]} args={[120, 120]} infiniteGrid fadeDistance={55} fadeStrength={1.5}
        cellSize={1} cellThickness={0.5} cellColor={modo === 'dark' ? '#1C1E22' : '#DCE1E8'}
        sectionSize={5} sectionThickness={0.8} sectionColor={modo === 'dark' ? '#26282C' : '#C9D0DA'}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <shadowMaterial opacity={0.45} />
      </mesh>
      {/* Andén de la entrada */}
      <Caja desde={[6.1, -0.12, zPuerta - 0.8]} hasta={[CALLE_X - 1.5, -0.04, zPuerta + 0.8]} color="#00276C" sombra={false} />
      {/* Calle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CALLE_X, -0.125, 0]} receiveShadow>
        <planeGeometry args={[3.2, 120]} />
        <meshStandardMaterial color={modo === 'dark' ? '#121316' : '#D5DAE2'} />
      </mesh>
      {Array.from({ length: 20 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[CALLE_X + 1.35, -0.12, -40 + i * 4]}>
          <planeGeometry args={[0.08, 1.6]} />
          <meshBasicMaterial color="#9E6B00" />
        </mesh>
      ))}
    </group>
  );
}
