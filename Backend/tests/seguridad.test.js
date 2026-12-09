// CP-03: un usuario sin rol admin no puede modificar el catálogo.
// Estas pruebas no necesitan base de datos: el rechazo ocurre antes de consultarla.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'secreto-solo-para-pruebas';
const { crearApp } = await import('../src/app.js');

let servidor;
let base;

before(async () => {
  servidor = crearApp().listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  base = `http://localhost:${servidor.address().port}/api`;
});

after(() => servidor.close());

const tokenCon = (rol) => jwt.sign({ sub: 1, rol }, process.env.JWT_SECRET);

test('sin token el CRUD responde 401', async () => {
  const respuesta = await fetch(`${base}/electrodomesticos`, { method: 'POST' });
  assert.equal(respuesta.status, 401);
});

test('con rol usuario el CRUD responde 403', async () => {
  for (const [metodo, ruta] of [['POST', ''], ['PUT', '/1'], ['DELETE', '/1']]) {
    const respuesta = await fetch(`${base}/electrodomesticos${ruta}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${tokenCon('usuario')}`, 'Content-Type': 'application/json' },
      body: metodo === 'DELETE' ? undefined : '{}',
    });
    assert.equal(respuesta.status, 403, `${metodo} ${ruta}`);
  }
});

test('un token alterado responde 401', async () => {
  const falso = jwt.sign({ sub: 1, rol: 'admin' }, 'otro-secreto');
  const respuesta = await fetch(`${base}/electrodomesticos/1`, {
    method: 'DELETE', headers: { Authorization: `Bearer ${falso}` },
  });
  assert.equal(respuesta.status, 401);
});

test('admin con datos sin fuente documental recibe 400', async () => {
  const respuesta = await fetch(`${base}/electrodomesticos`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenCon('admin')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: 'x', zona_casa: 'sala', estado: 'Prendido' }),
  });
  assert.equal(respuesta.status, 400);
  assert.match((await respuesta.json()).error, /fuente_documental/);
});

test('admin con carga térmica null recibe 400', async () => {
  const respuesta = await fetch(`${base}/electrodomesticos`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenCon('admin')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: 'Dispositivo de prueba',
      zona_casa: 'sala',
      es_por_defecto: false,
      estado: 'Prendido',
      potencia_activa_kw: 0.1,
      consumo_standby_kw: null,
      horas_uso_diario: 1,
      carga_termica_kw: null,
      fuente_documental: 'Estimación de prueba',
    }),
  });
  assert.equal(respuesta.status, 400);
  assert.match((await respuesta.json()).error, /carga_termica_kw/);
});

test('una predicción con estado inválido responde 400', async () => {
  const respuesta = await fetch(`${base}/predicciones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dispositivos: [{ id: 1, estado: 'Medio' }], periodo: { unidad: 'minutos', cantidad: 1 } }),
  });
  assert.equal(respuesta.status, 400);
});
