import { Router } from 'express';
import { ErrorHttp, validarPeticion } from '../api/errores.js';
import { predecir, reentrenar } from '../api/mlCliente.js';
import { requiereAdmin, requiereAutenticacion } from '../auth/middleware.js';
import * as repositorio from './repositorio.js';
import { validarElectrodomestico, validarId, validarPrediccion } from './validaciones.js';

const envolver = (manejador) => (req, res, next) => manejador(req, res).catch(next);

// Catálogo: lectura pública, escritura solo para admin con reentrenamiento KNN (RF-04).
export const rutasElectrodomesticos = Router();

rutasElectrodomesticos.get('/', envolver(async (_req, res) => {
  res.json(await repositorio.listar());
}));

rutasElectrodomesticos.post('/', requiereAutenticacion, requiereAdmin, validarElectrodomestico, validarPeticion,
  envolver(async (req, res) => {
    const creado = await repositorio.crear(req.body);
    res.status(201).json({ electrodomestico: creado, ...(await reentrenar()) });
  }));

rutasElectrodomesticos.put('/:id', requiereAutenticacion, requiereAdmin, validarId, validarElectrodomestico,
  validarPeticion, envolver(async (req, res) => {
    const actualizado = await repositorio.actualizar(req.params.id, req.body);
    if (!actualizado) throw new ErrorHttp(404, 'El electrodoméstico no existe.');
    res.json({ electrodomestico: actualizado, ...(await reentrenar()) });
  }));

rutasElectrodomesticos.delete('/:id', requiereAutenticacion, requiereAdmin, validarId, validarPeticion,
  envolver(async (req, res) => {
    if (!(await repositorio.eliminar(req.params.id))) throw new ErrorHttp(404, 'El electrodoméstico no existe.');
    res.json({ eliminado: true, ...(await reentrenar()) });
  }));

// Predicciones: el frontend nunca llama a FastAPI directamente.
export const rutasPredicciones = Router();

rutasPredicciones.post('/', validarPrediccion, validarPeticion, envolver(async (req, res) => {
  const { dispositivos, periodo } = req.body;
  res.json(await predecir({
    dispositivos: dispositivos.map(({ id, estado }) => ({ id, estado })),
    periodo: { unidad: periodo.unidad, cantidad: periodo.cantidad },
  }));
}));
