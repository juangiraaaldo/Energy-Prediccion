import { body, param } from 'express-validator';

export const ZONAS = ['sala', 'cocina', 'habitacion', 'estudio', 'lavanderia'];
export const ESTADOS = ['Prendido', 'Apagado/Conectado', 'Apagado/Desconectado'];
export const UNIDADES = ['minutos', 'dias', 'semanas', 'meses'];

export const validarId = param('id').isInt({ min: 1 }).withMessage('debe ser un entero positivo').toInt();

// Las unidades se validan por separado: potencia en kW, horas en h, nunca kWh.
export const validarElectrodomestico = [
  body('nombre').isString().trim().isLength({ min: 2, max: 120 }).withMessage('entre 2 y 120 caracteres'),
  body('zona_casa').isIn(ZONAS).withMessage(`debe ser una de: ${ZONAS.join(', ')}`),
  body('es_por_defecto').isBoolean().withMessage('debe ser verdadero o falso').toBoolean(),
  body('estado').isIn(ESTADOS).withMessage(`debe ser uno de: ${ESTADOS.join(', ')}`),
  body('potencia_activa_kw').isFloat({ gt: 0, max: 100 }).withMessage('kW mayor que 0').toFloat(),
  body('consumo_standby_kw').optional({ values: 'null' }).isFloat({ min: 0, max: 100 }).withMessage('kW desde 0').toFloat()
    .custom((valor, { req }) => valor <= Number(req.body.potencia_activa_kw))
    .withMessage('no puede superar la potencia activa'),
  body('horas_uso_diario').isFloat({ min: 0, max: 24 }).withMessage('entre 0 y 24 horas').toFloat(),
  body('carga_termica_kw').isFloat({ min: 0, max: 100 }).withMessage('kW térmicos desde 0').toFloat(),
  body('fuente_documental').isString().trim().isLength({ min: 5, max: 500 })
    .withMessage('es obligatoria: enlace o referencia de la ficha técnica'),
];

export const validarPrediccion = [
  body('dispositivos').isArray({ min: 1, max: 200 }).withMessage('envía entre 1 y 200 dispositivos'),
  body('dispositivos.*.id').isInt({ min: 1 }).toInt(),
  body('dispositivos.*.estado').isIn(ESTADOS),
  body('periodo.unidad').isIn(UNIDADES).withMessage(`debe ser una de: ${UNIDADES.join(', ')}`),
  body('periodo.cantidad').isFloat({ gt: 0, max: 525600 }).toFloat(),
];
