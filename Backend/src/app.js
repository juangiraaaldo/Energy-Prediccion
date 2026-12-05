import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { manejadorErrores } from './api/errores.js';
import { documentoOpenApi } from './api/swagger.js';
import { rutasAuth } from './auth/rutasAuth.js';
import { rutasElectrodomesticos, rutasPredicciones } from './dispositivos/rutas.js';

export function crearApp() {
  const app = express();
  app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/salud', (_req, res) => res.json({ estado: 'ok' }));
  app.use('/api/auth', rutasAuth);
  app.use('/api/electrodomesticos', rutasElectrodomesticos);
  app.use('/api/predicciones', rutasPredicciones);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(documentoOpenApi));

  app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
  app.use(manejadorErrores);
  return app;
}
