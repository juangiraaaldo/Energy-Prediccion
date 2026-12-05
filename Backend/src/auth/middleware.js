import jwt from 'jsonwebtoken';
import { ErrorHttp } from '../api/errores.js';

/** Exige un JWT válido en el encabezado Authorization: Bearer <token>. */
export function requiereAutenticacion(req, _res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new ErrorHttp(401, 'Inicia sesión para realizar esta acción.'));
  }
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new ErrorHttp(401, 'La sesión expiró o no es válida. Inicia sesión de nuevo.'));
  }
}

/** Solo deja pasar a usuarios con rol admin (RN-05). Va después de requiereAutenticacion. */
export function requiereAdmin(req, _res, next) {
  if (req.usuario?.rol !== 'admin') {
    return next(new ErrorHttp(403, 'Solo un administrador puede modificar el catálogo.'));
  }
  next();
}
