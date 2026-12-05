import { validationResult } from 'express-validator';

export class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

/** Corta la petición con 400 si express-validator encontró errores. */
export function validarPeticion(req, _res, next) {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    const detalle = errores.array().map((e) => `${e.path}: ${e.msg}`).join('; ');
    return next(new ErrorHttp(400, `Datos inválidos. ${detalle}`));
  }
  next();
}

/** Respuesta uniforme de errores; nunca expone secretos ni trazas al cliente. */
export function manejadorErrores(error, _req, res, _next) {
  const estado = error.estado ?? 500;
  if (estado >= 500) console.error(error);
  res.status(estado).json({
    error: estado >= 500 ? 'Error interno del servidor. Intenta de nuevo en unos segundos.' : error.message,
  });
}
