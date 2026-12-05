// Crea (o actualiza) el primer administrador a partir de ADMIN_CORREO y ADMIN_PASSWORD.
// Uso: npm run crear-admin   — luego borra ADMIN_PASSWORD de tu .env.
import bcrypt from 'bcrypt';
import { consultar, obtenerPool } from '../api/db.js';

const correo = process.env.ADMIN_CORREO?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!correo || !password || password.length < 10) {
  console.error('Define ADMIN_CORREO y ADMIN_PASSWORD (mínimo 10 caracteres) en Backend/.env.');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
await consultar(
  `INSERT INTO usuarios (correo, password_hash, rol) VALUES ($1, $2, 'admin')
   ON CONFLICT (correo) DO UPDATE SET password_hash = EXCLUDED.password_hash, rol = 'admin'`,
  [correo, hash],
);
console.log(`Administrador listo: ${correo}`);
await obtenerPool().end();
