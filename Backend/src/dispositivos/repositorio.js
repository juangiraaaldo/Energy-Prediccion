import { consultar } from '../api/db.js';

const COLUMNAS = `id, nombre, zona_casa, es_por_defecto, estado, potencia_activa_kw,
  consumo_standby_kw, horas_uso_diario, carga_termica_kw, fuente_documental, actualizado_en`;

const CAMPOS = [
  'nombre', 'zona_casa', 'es_por_defecto', 'estado', 'potencia_activa_kw',
  'consumo_standby_kw', 'horas_uso_diario', 'carga_termica_kw', 'fuente_documental',
];

const valores = (datos) => CAMPOS.map((campo) => datos[campo]);

export async function listar() {
  const { rows } = await consultar(`SELECT ${COLUMNAS} FROM electrodomesticos ORDER BY es_por_defecto DESC, nombre`);
  return rows;
}

export async function crear(datos) {
  const { rows } = await consultar(
    `INSERT INTO electrodomesticos (${CAMPOS.join(', ')})
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING ${COLUMNAS}`,
    valores(datos),
  );
  return rows[0];
}

export async function actualizar(id, datos) {
  const asignaciones = CAMPOS.map((campo, i) => `${campo} = $${i + 1}`).join(', ');
  const { rows } = await consultar(
    `UPDATE electrodomesticos SET ${asignaciones}, actualizado_en = now()
     WHERE id = $${CAMPOS.length + 1} RETURNING ${COLUMNAS}`,
    [...valores(datos), id],
  );
  return rows[0] ?? null;
}

export async function eliminar(id) {
  const { rowCount } = await consultar('DELETE FROM electrodomesticos WHERE id = $1', [id]);
  return rowCount > 0;
}
