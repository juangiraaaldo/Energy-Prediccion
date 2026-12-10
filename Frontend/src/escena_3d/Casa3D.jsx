import { Html, OrbitControls, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdditiveBlending } from 'three';
import { Camion, Repartidor } from './Entrega3D.jsx';
import { Casa, Entorno } from './Estructura.jsx';
import { ALTO_MURO, ZONAS, colorTermico, posicionEnZona } from './zonas.js';
import { formatearPotencia } from '../unidades.js';

const ESTADOS = [
  { valor: 'Prendido', corto: 'Prendido' },
  { valor: 'Apagado/Conectado', corto: 'Conectado' },
  { valor: 'Apagado/Desconectado', corto: 'Desconectado' },
];

// Aspecto del aparato según su estado (RN-01): prendido brilla, conectado queda en espera, desconectado se apaga.
const ASPECTO = {
  Prendido: { cuerpo: '#FFD500', emisivo: '#FFB703', intensidad: 0.9, piloto: '#FFF01F' },
  'Apagado/Conectado': { cuerpo: '#5B7DCF', emisivo: '#014BA0', intensidad: 0.25, piloto: '#96B3FF' },
  'Apagado/Desconectado': { cuerpo: '#3A3D43', emisivo: '#000000', intensidad: 0, piloto: '#26282C' },
};

function PisoTermico({ zona, cargaKw, maxKw }) {
  const z = ZONAS[zona];
  const color = useMemo(() => colorTermico(cargaKw / maxKw), [cargaKw, maxKw]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(z.x0 + z.x1) / 2, 0.005, (z.z0 + z.z1) / 2]} receiveShadow>
      <planeGeometry args={[z.x1 - z.x0 - 0.18, z.z1 - z.z0 - 0.18]} />
      <meshBasicMaterial color={color} transparent opacity={0.5} />
    </mesh>
  );
}

/** Nombre grande de la zona sobre su muro del fondo, con su carga térmica estimada. */
function EtiquetaZona({ zona, cargaKw }) {
  const z = ZONAS[zona];
  const [x, zz] = z.etiqueta ?? [(z.x0 + z.x1) / 2, z.z0 + 0.3];
  return (
    <Html position={[x, ALTO_MURO + 0.25, zz]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <div className="etiqueta-zona">
        <span className="etiqueta-zona__nombre">{z.nombre}</span>
        <span className="etiqueta-zona__dato">{formatearPotencia(cargaKw)} de calor</span>
      </div>
    </Html>
  );
}

/** Control del aparato seleccionado: estado y, si lo agregó el usuario, quitarlo (RN-02). */
function ControlAparato({ dispositivo, etiqueta, tasa, alCambiarEstado, alEliminar, alCerrar }) {
  return (
    <Html position={[0, 1.15, 0]} center zIndexRange={[30, 20]} style={{ pointerEvents: 'auto' }}>
      {/* Detener la propagación evita que el lienzo 3D tome el clic como "clic en vacío" y cierre el control */}
      <div
        className="control-aparato" role="dialog" aria-label={`Control de ${etiqueta}`}
        onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}
      >
        <div className="control-aparato__titulo">
          <strong>{etiqueta}</strong>
          <button type="button" className="control-aparato__cerrar" aria-label="Cerrar" onClick={alCerrar}>×</button>
        </div>
        <p className="control-aparato__dato">
          {formatearPotencia(tasa?.potenciaKw ?? 0)} eléctricos y {formatearPotencia(tasa?.cargaKw ?? 0)} de calor (estimado)
        </p>
        <div className="control-aparato__estados" role="group" aria-label="Estado">
          {ESTADOS.map((e) => (
            <button
              key={e.valor} type="button" aria-pressed={dispositivo.estado === e.valor}
              className={`control-aparato__estado control-aparato__estado--${e.corto.toLowerCase()}`}
              onClick={() => alCambiarEstado(dispositivo.uid, e.valor)}
            >
              {e.corto}
            </button>
          ))}
        </div>
        {dispositivo.esPorDefecto
          ? <p className="control-aparato__nota">Viene con la casa: se puede apagar, no quitar.</p>
          : (
            <button type="button" className="control-aparato__quitar" onClick={() => { alEliminar(dispositivo.uid); alCerrar(); }}>
              Quitar de la casa
            </button>
          )}
      </div>
    </Html>
  );
}

function InformacionAparato({ dispositivo, etiqueta, tasa }) {
  const zona = ZONAS[dispositivo.zona]?.nombre ?? dispositivo.zona;
  return (
    <Html position={[0, 1.25, 0]} center zIndexRange={[20, 10]} style={{ pointerEvents: 'none' }}>
      <div className="info-aparato" role="tooltip">
        <strong>{etiqueta}</strong>
        <span>{zona} · {dispositivo.estado}</span>
        <span>Consumo eléctrico: {tasa ? formatearPotencia(tasa.potenciaKw) : 'Calculando…'}</span>
        <span>Carga térmica: {tasa ? formatearPotencia(tasa.cargaKw) : 'Calculando…'}</span>
      </div>
    </Html>
  );
}

function Aparato({ dispositivo, etiqueta, posicion, tasa, maxKw, seleccionado, alSeleccionar, alCambiarEstado, alEliminar }) {
  const [mostrarInfo, setMostrarInfo] = useState(false);
  const temporizadorHover = useRef(null);
  const cargaKw = tasa?.cargaKw ?? 0;
  const intensidad = Math.min(cargaKw / maxKw, 1);
  const colorCalor = useMemo(() => colorTermico(intensidad), [intensidad]);
  const a = ASPECTO[dispositivo.estado];

  useEffect(() => () => clearTimeout(temporizadorHover.current), []);

  const iniciarHover = () => {
    document.body.style.cursor = 'pointer';
    clearTimeout(temporizadorHover.current);
    if (seleccionado) return;
    temporizadorHover.current = setTimeout(() => setMostrarInfo(true), 1200);
  };

  const terminarHover = () => {
    clearTimeout(temporizadorHover.current);
    temporizadorHover.current = null;
    setMostrarInfo(false);
    document.body.style.cursor = '';
  };

  return (
    <group position={posicion}>
      {/* Halo térmico: crece y se calienta con la carga estimada */}
      {intensidad > 0.001 && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.35 + intensidad * 0.6, 36]} />
          <meshBasicMaterial color={colorCalor} transparent opacity={0.65} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      )}
      <RoundedBox
        args={[0.5, 0.7, 0.42]} radius={0.05} smoothness={3} position={[0, 0.35, 0]} castShadow
        onClick={(e) => { e.stopPropagation(); terminarHover(); alSeleccionar(dispositivo.uid); }}
        onPointerOver={iniciarHover}
        onPointerOut={terminarHover}
      >
        <meshStandardMaterial color={a.cuerpo} emissive={a.emisivo} emissiveIntensity={a.intensidad} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.6, 0.215]}>
        <boxGeometry args={[0.3, 0.05, 0.01]} />
        <meshBasicMaterial color={a.piloto} />
      </mesh>
      {mostrarInfo && !seleccionado && (
        <InformacionAparato dispositivo={dispositivo} etiqueta={etiqueta} tasa={tasa} />
      )}
      {seleccionado && (
        <>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.66, 0.86, 0.58]} />
            <meshBasicMaterial color="#FFF01F" wireframe />
          </mesh>
          <ControlAparato
            dispositivo={dispositivo} etiqueta={etiqueta} tasa={tasa}
            alCambiarEstado={alCambiarEstado} alEliminar={alEliminar} alCerrar={() => alSeleccionar(null)}
          />
        </>
      )}
    </group>
  );
}

/** Aleja la cámara en pantallas angostas para que quepa toda la casa. */
function Encuadre() {
  const camara = useThree((s) => s.camera);
  const controles = useThree((s) => s.controls);
  const aspecto = useThree((s) => s.size.width / Math.max(s.size.height, 1));
  useEffect(() => {
    if (!controles) return;
    const distancia = 21 * Math.max(1, 1.5 / aspecto);
    const direccion = camara.position.clone().sub(controles.target).setLength(distancia);
    camara.position.copy(controles.target).add(direccion);
    controles.update();
  }, [aspecto, camara, controles]);
  return null;
}

export default function Casa3D({ casa, tasas, etiquetas, entrega, seleccionado, alSeleccionar, alCambiarEstado, alEliminar, maxKw, modo }) {
  const { posiciones, cargaPorZona, conteoPorZona } = useMemo(() => {
    const porZona = {};
    for (const d of casa) (porZona[d.zona] ??= []).push(d);
    const pos = {};
    const conteo = {};
    const carga = Object.fromEntries(Object.keys(ZONAS).map((z) => [z, 0]));
    for (const [zona, lista] of Object.entries(porZona)) {
      conteo[zona] = lista.length;
      lista.forEach((d, i) => {
        pos[d.uid] = posicionEnZona(zona, i);
        carga[zona] += tasas[d.uid]?.cargaKw ?? 0;
      });
    }
    return { posiciones: pos, cargaPorZona: carga, conteoPorZona: conteo };
  }, [casa, tasas]);

  return (
    <Canvas
      shadows
      camera={{ position: [13, 17, 15], fov: 32 }}
      dpr={[1, 2]}
      onPointerMissed={() => alSeleccionar(null)}
      aria-label="Modelo 3D de la casa en corte con la carga térmica por zona"
    >
      <color attach="background" args={[modo === 'dark' ? '#000000' : '#F3F5F8']} />
      <ambientLight intensity={modo === 'dark' ? 0.35 : 0.65} />
      <hemisphereLight args={['#96B3FF', modo === 'dark' ? '#000000' : '#E8ECF2', 0.45]} />
      <directionalLight
        position={[9, 16, 7]} intensity={1.15} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-15} shadow-camera-right={15}
        shadow-camera-top={15} shadow-camera-bottom={-15} shadow-bias={-0.0004}
      />

      <Entorno modo={modo} />
      <Casa />

      {Object.keys(ZONAS).map((zona) => (
        <group key={zona}>
          <PisoTermico zona={zona} cargaKw={cargaPorZona[zona]} maxKw={maxKw} />
          <EtiquetaZona zona={zona} cargaKw={cargaPorZona[zona]} />
        </group>
      ))}

      {casa.map((d) => (
        <Aparato
          key={d.uid} dispositivo={d} etiqueta={etiquetas[d.uid] ?? d.nombre} posicion={posiciones[d.uid]}
          tasa={tasas[d.uid]} maxKw={maxKw} seleccionado={seleccionado === d.uid}
          alSeleccionar={alSeleccionar} alCambiarEstado={alCambiarEstado} alEliminar={alEliminar}
        />
      ))}

      <Camion entrega={entrega} />
      <Repartidor entrega={entrega} conteoPorZona={conteoPorZona} />

      <OrbitControls
        makeDefault target={[2.4, 0, 0.6]} enablePan={false}
        minDistance={12} maxDistance={60} minPolarAngle={0.3} maxPolarAngle={Math.PI / 2.3}
      />
      <Encuadre />
    </Canvas>
  );
}
