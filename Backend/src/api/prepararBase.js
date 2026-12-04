// Crea las tablas (esquema.sql) y, con --demo, carga la semilla de demostración ficticia.
// Uso: npm run preparar-base            -> solo tablas
//      npm run preparar-base -- --demo  -> tablas + aparatos DEMO (solo para local)
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { obtenerPool } from './db.js';

const carpetaDatos = new URL('../../../ml_service/src/datos/', import.meta.url);
const leer = (archivo) => readFile(fileURLToPath(new URL(archivo, carpetaDatos)), 'utf8');

const pool = obtenerPool();
try {
  await pool.query(await leer('esquema.sql'));
  console.log('Tablas listas (usuarios, electrodomesticos).');
  if (process.argv.includes('--demo')) {
    await pool.query(await leer('semilla_demo.sql'));
    console.log('Aparatos DEMO cargados. Son ficticios: bórralos antes de entregar.');
  }
  const { rows } = await pool.query('SELECT count(*)::int AS n FROM electrodomesticos');
  console.log(`Aparatos en el catálogo: ${rows[0].n}`);
} catch (error) {
  console.error('No se pudo preparar la base:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
