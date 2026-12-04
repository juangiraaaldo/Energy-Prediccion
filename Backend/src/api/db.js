import pg from 'pg';

// NUMERIC llega como texto desde pg; se convierte a número para no mezclar tipos.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (valor) => Number(valor));

let pool;

export function obtenerPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error('Falta la variable de entorno DATABASE_URL.');
    }
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      // Supabase exige SSL fuera de localhost.
      ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

export function consultar(texto, parametros) {
  return obtenerPool().query(texto, parametros);
}
