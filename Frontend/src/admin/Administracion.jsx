import {
  Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
  MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import { useState } from 'react';
import {
  actualizarElectrodomestico, crearElectrodomestico, eliminarElectrodomestico, iniciarSesion, mensajeDeError,
} from '../api/cliente.js';
import { ZONAS } from '../escena_3d/zonas.js';

const VACIO = {
  nombre: '', zona_casa: 'sala', es_por_defecto: false, estado: 'Apagado/Conectado',
  potencia_activa_kw: '', consumo_standby_kw: '', horas_uso_diario: '', carga_termica_kw: '', fuente_documental: '',
};

function Acceso({ alEntrar }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const { token, usuario } = await iniciarSesion(correo, password);
      if (usuario.rol !== 'admin') {
        setError('Tu cuenta no tiene permisos de administrador.');
        return;
      }
      alEntrar({ token, usuario });
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Box component="form" onSubmit={enviar} sx={{ display: 'grid', gap: 2, maxWidth: 360, pt: 1 }}>
      <Typography variant="body2" color="text.secondary">
        Solo los administradores pueden registrar o cambiar electrodomésticos del catálogo.
      </Typography>
      <TextField label="Correo" type="email" autoComplete="username" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
      <TextField label="Contraseña" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <Alert severity="warning">{error}</Alert>}
      <Button type="submit" variant="contained" disabled={enviando}>{enviando ? 'Entrando…' : 'Iniciar sesión'}</Button>
    </Box>
  );
}

function Formulario({ inicial, alGuardar, alCancelar, guardando }) {
  const [datos, setDatos] = useState(inicial);
  const campo = (nombre) => ({
    value: datos[nombre],
    onChange: (e) => setDatos({ ...datos, [nombre]: e.target.value }),
  });
  const numero = { type: 'number', inputProps: { step: 'any', min: 0 }, required: true };

  const enviar = (e) => {
    e.preventDefault();
    alGuardar({
      ...datos,
      potencia_activa_kw: Number(datos.potencia_activa_kw),
      consumo_standby_kw: Number(datos.consumo_standby_kw),
      horas_uso_diario: Number(datos.horas_uso_diario),
      carga_termica_kw: Number(datos.carga_termica_kw),
    });
  };

  return (
    <Box component="form" onSubmit={enviar} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, pt: 1 }}>
      <TextField label="Nombre" required {...campo('nombre')} />
      <TextField select label="Zona de la casa" {...campo('zona_casa')}>
        {Object.entries(ZONAS).map(([v, z]) => <MenuItem key={v} value={v}>{z.nombre}</MenuItem>)}
      </TextField>
      <TextField label="Potencia activa (kW)" helperText="Dato de la ficha técnica, en kW" {...numero} {...campo('potencia_activa_kw')} />
      <TextField label="Consumo en espera (kW)" helperText="Apagado pero conectado, en kW" {...numero} {...campo('consumo_standby_kw')} />
      <TextField label="Horas de uso por día" helperText="Según guía energética, de 0 a 24" {...numero} inputProps={{ step: 'any', min: 0, max: 24 }} {...campo('horas_uso_diario')} />
      <TextField label="Carga térmica (kW)" helperText="Calor emitido estando prendido" {...numero} {...campo('carga_termica_kw')} />
      <TextField select label="Estado inicial" {...campo('estado')}>
        {['Prendido', 'Apagado/Conectado', 'Apagado/Desconectado'].map((e) => <MenuItem key={e} value={e}>{e}</MenuItem>)}
      </TextField>
      <FormControlLabel
        control={<Checkbox checked={datos.es_por_defecto} onChange={(e) => setDatos({ ...datos, es_por_defecto: e.target.checked })} />}
        label="Viene con la casa (no se puede quitar)"
      />
      <TextField
        label="Fuente documental" required multiline minRows={2} sx={{ gridColumn: '1 / -1' }}
        helperText="Enlace o referencia de la ficha técnica oficial de donde salen los datos"
        {...campo('fuente_documental')}
      />
      <Stack direction="row" gap={1} sx={{ gridColumn: '1 / -1' }}>
        <Button type="submit" variant="contained" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar electrodoméstico'}</Button>
        <Button onClick={alCancelar}>Cancelar</Button>
      </Stack>
    </Box>
  );
}

export default function Administracion({ abierto, alCerrar, catalogo, alCambiarCatalogo }) {
  const [sesion, setSesion] = useState(null);
  const [editando, setEditando] = useState(null); // null: lista; objeto: formulario
  const [mensaje, setMensaje] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const informar = (respuesta, accion) => {
    setMensaje(respuesta.modelo_actualizado
      ? { tipo: 'success', texto: `Electrodoméstico ${accion}. El modelo KNN se reentrenó con el catálogo vigente.` }
      : { tipo: 'warning', texto: `Electrodoméstico ${accion}, pero el modelo no se reentrenó: ${respuesta.detalle ?? 'revisa el servicio ML'}.` });
  };

  const guardar = async (datos) => {
    setGuardando(true);
    try {
      const respuesta = datos.id
        ? await actualizarElectrodomestico(sesion.token, datos.id, datos)
        : await crearElectrodomestico(sesion.token, datos);
      informar(respuesta, 'guardado');
      setEditando(null);
      alCambiarCatalogo();
    } catch (e) {
      setMensaje({ tipo: 'warning', texto: mensajeDeError(e) });
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (item) => {
    if (!window.confirm(`¿Eliminar ${item.nombre} del catálogo? También saldrá de la simulación.`)) return;
    try {
      informar(await eliminarElectrodomestico(sesion.token, item.id), 'eliminado');
      alCambiarCatalogo();
    } catch (e) {
      setMensaje({ tipo: 'warning', texto: mensajeDeError(e) });
    }
  };

  return (
    <Dialog open={abierto} onClose={alCerrar} fullWidth maxWidth={sesion ? 'lg' : 'xs'}>
      <DialogTitle>
        {!sesion ? 'Acceso de administrador' : editando ? (editando.id ? `Editar ${editando.nombre}` : 'Registrar electrodoméstico') : 'Catálogo de electrodomésticos'}
      </DialogTitle>
      <DialogContent>
        {mensaje && <Alert severity={mensaje.tipo} onClose={() => setMensaje(null)} sx={{ mb: 2 }}>{mensaje.texto}</Alert>}
        {!sesion && <Acceso alEntrar={setSesion} />}
        {sesion && editando && (
          <Formulario inicial={editando} guardando={guardando} alGuardar={guardar} alCancelar={() => setEditando(null)} />
        )}
        {sesion && !editando && (
          <>
            <Button variant="contained" onClick={() => setEditando(VACIO)} sx={{ mb: 2 }}>Registrar electrodoméstico</Button>
            {catalogo.length === 0 ? (
              <Typography color="text.secondary">El catálogo está vacío. Registra el primer electrodoméstico con su ficha técnica.</Typography>
            ) : (
              <TableContainer sx={{ maxHeight: 420 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      {['Nombre', 'Zona', 'Con la casa', 'Estado inicial', 'kW activa', 'kW espera', 'h/día', 'kW térmicos', 'Fuente', ''].map((t) => (
                        <TableCell key={t}>{t}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {catalogo.map((d) => (
                      <TableRow key={d.id} hover>
                        <TableCell>{d.nombre}</TableCell>
                        <TableCell>{ZONAS[d.zona_casa]?.nombre}</TableCell>
                        <TableCell>{d.es_por_defecto ? 'Sí' : 'No'}</TableCell>
                        <TableCell>{d.estado}</TableCell>
                        <TableCell>{d.potencia_activa_kw}</TableCell>
                        <TableCell>{d.consumo_standby_kw}</TableCell>
                        <TableCell>{d.horas_uso_diario}</TableCell>
                        <TableCell>{d.carga_termica_kw}</TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={d.fuente_documental}>
                          {d.fuente_documental}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Button size="small" onClick={() => setEditando(d)}>Editar</Button>
                          <IconButton size="small" aria-label={`Eliminar ${d.nombre}`} onClick={() => eliminar(d)}>
                            <Box component="span" aria-hidden sx={{ fontSize: 18, lineHeight: 1 }}>×</Box>
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        {sesion && <Button onClick={() => { setSesion(null); setEditando(null); }}>Cerrar sesión</Button>}
        <Button onClick={alCerrar}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}
