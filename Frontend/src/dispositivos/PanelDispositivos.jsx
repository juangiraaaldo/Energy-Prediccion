import {
  Box, Button, Checkbox, FormControlLabel, IconButton, Paper, Stack, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from '@mui/material';
import { useState } from 'react';
import { ZONAS } from '../escena_3d/zonas.js';
import { COLOR_ESTADO, FUENTE_CIFRAS, SUPERFICIE } from '../tema.js';
import { formatearPotencia } from '../unidades.js';

const ESTADOS = [
  { valor: 'Prendido', corto: 'Prendido' },
  { valor: 'Apagado/Conectado', corto: 'Conectado' },
  { valor: 'Apagado/Desconectado', corto: 'Desconectado' },
];

function textoEntrega(entrega) {
  const n = entrega.cargamento.length;
  const paquetes = `${n} ${n === 1 ? 'paquete' : 'paquetes'}`;
  switch (entrega.fase) {
    case 'en_camino': return `El camión viene con ${paquetes}. Lo que pidas mientras esté en camino o entregando viaja en el mismo camión.`;
    case 'descargando': return `El camión dejó ${paquetes} en la entrada.`;
    case 'repartiendo': return `Ubicando ${entrega.cargamento[entrega.indice]?.nombre} en ${ZONAS[entrega.cargamento[entrega.indice]?.zona_casa]?.nombre.toLowerCase()}.`;
    case 'regresando': return entrega.proximoViaje.length
      ? 'El camión vuelve por tu siguiente pedido.' : 'Entrega terminada.';
    default: return null;
  }
}

function FilaDispositivo({ d, tasa, etiqueta, seleccionado, alSeleccionar, alCambiarEstado, alEliminar }) {
  return (
    <Box
      component="li"
      onClick={() => alSeleccionar(d.uid)}
      sx={{
        listStyle: 'none', display: 'grid', gridTemplateColumns: '1fr auto 28px', alignItems: 'center', gap: 1,
        py: 0.75, px: 1, cursor: 'pointer',
        borderLeft: `3px solid ${seleccionado ? '#FFF01F' : COLOR_ESTADO[d.estado]}`,
        bgcolor: seleccionado ? SUPERFICIE.elevado : 'transparent',
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body1" noWrap>{etiqueta}</Typography>
        <Typography variant="body2" color="text.secondary">
          {ZONAS[d.zona]?.nombre}, {formatearPotencia(tasa?.potenciaKw ?? 0)} ahora
          {d.esPorDefecto ? ' (viene incluido)' : ''}
        </Typography>
      </Box>
      <ToggleButtonGroup
        size="small" exclusive value={d.estado}
        onChange={(_e, v) => v && alCambiarEstado(d.uid, v)}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Estado de ${etiqueta}`}
      >
        {ESTADOS.map((e) => (
          <ToggleButton
            key={e.valor} value={e.valor} aria-label={e.valor}
            sx={{ px: 1, py: 0.25, fontSize: '0.75rem', '&.Mui-selected': { color: COLOR_ESTADO[e.valor], borderColor: COLOR_ESTADO[e.valor] } }}
          >
            {e.corto}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {d.esPorDefecto ? <span /> : (
        <Tooltip title={`Quitar ${etiqueta}`}>
          <IconButton size="small" aria-label={`Quitar ${etiqueta}`} onClick={(e) => { e.stopPropagation(); alEliminar(d.uid); }}>
            <Box component="span" aria-hidden sx={{ fontSize: 18, lineHeight: 1 }}>×</Box>
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}

export default function PanelDispositivos({
  casa, tasas, etiquetas, catalogo, cargandoCatalogo, entrega, seleccionado,
  modo, alSeleccionar, alCambiarEstado, alEliminar, alPedir, alAbrirAdmin,
}) {
  const [marcados, setMarcados] = useState([]);
  const disponibles = catalogo.filter((d) => !d.es_por_defecto);
  const aviso = textoEntrega(entrega);

  const alternar = (id) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const implementar = () => {
    alPedir(disponibles.filter((d) => marcados.includes(d.id)));
    setMarcados([]);
  };

  if (!cargandoCatalogo && catalogo.length === 0) {
    return (
      <Paper component="section" sx={{ p: 2.5 }}>
        <Typography variant="h2" component="h2" gutterBottom>Tu hogar todavía no tiene aparatos</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '62ch', mb: 2 }}>
          El catálogo está vacío. Un administrador debe registrar cada electrodoméstico con los datos de su ficha
          técnica oficial; después aparecerá aquí y en su zona de la casa.
        </Typography>
        <Button variant="contained" onClick={alAbrirAdmin}>Administrar catálogo</Button>
      </Paper>
    );
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.6fr 1fr' }, gap: 1.5 }}>
      <Paper component="section" sx={{ p: 1.75 }}>
        <Typography variant="h2" component="h2" sx={{ mb: 1 }}>Aparatos en tu hogar ({casa.length})</Typography>
        <Box sx={{ maxHeight: 380, overflowY: 'auto', pr: 0.5 }}>
          {Object.entries(ZONAS).map(([clave, zona]) => {
            const deZona = casa.filter((d) => d.zona === clave);
            if (deZona.length === 0) return null;
            return (
              <Box key={clave} component="section" aria-label={zona.nombre} sx={{ mb: 1.25 }}>
                <Typography
                  variant="h3" component="h3"
                  sx={{
                    mb: 0.5, pb: 0.5, borderBottom: `1px solid ${SUPERFICIE.borde}`,
                    fontFamily: FUENTE_CIFRAS, fontSize: '1rem', color: modo === 'light' ? '#805700' : '#FFD500',
                  }}
                >
                  {zona.nombre}
                </Typography>
                <Box component="ul" sx={{ m: 0, p: 0, display: 'grid', gap: 0.25 }}>
                  {deZona.map((d) => (
                    <FilaDispositivo
                      key={d.uid} d={d} tasa={tasas[d.uid]} etiqueta={etiquetas[d.uid]}
                      seleccionado={seleccionado === d.uid} alSeleccionar={alSeleccionar}
                      alCambiarEstado={alCambiarEstado} alEliminar={alEliminar}
                    />
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Paper>

      <Paper component="section" sx={{ p: 1.75, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h2" component="h2" sx={{ mb: 0.5 }}>Agregar dispositivos</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Llegan en camión y el repartidor los lleva a su zona de la casa.
        </Typography>
        {disponibles.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay dispositivos adicionales en el catálogo.</Typography>
        ) : (
          <Stack sx={{ maxHeight: 220, overflowY: 'auto' }}>
            {disponibles.map((d) => (
              <FormControlLabel
                key={d.id}
                control={<Checkbox size="small" checked={marcados.includes(d.id)} onChange={() => alternar(d.id)} />}
                label={<Typography variant="body2">{d.nombre} <Box component="span" sx={{ color: 'text.secondary' }}>({ZONAS[d.zona_casa]?.nombre})</Box></Typography>}
              />
            ))}
          </Stack>
        )}
        <Button variant="contained" disabled={marcados.length === 0} onClick={implementar} sx={{ mt: 1.5, alignSelf: 'flex-start' }}>
          Implementar {marcados.length > 0 ? `(${marcados.length})` : ''}
        </Button>
        {aviso && (
          <Typography variant="body2" role="status" sx={{ mt: 1.25, color: modo === 'light' ? '#805700' : '#FFD500' }}>{aviso}</Typography>
        )}
      </Paper>
    </Box>
  );
}
