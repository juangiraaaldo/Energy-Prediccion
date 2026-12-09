// Documentación OpenAPI servida en /api-docs.
const electrodomestico = {
  type: 'object',
  required: ['nombre', 'zona_casa', 'es_por_defecto', 'estado', 'potencia_activa_kw',
    'consumo_standby_kw', 'horas_uso_diario', 'carga_termica_kw', 'fuente_documental'],
  properties: {
    nombre: { type: 'string' },
    zona_casa: { type: 'string', enum: ['sala', 'cocina', 'habitacion', 'estudio', 'lavanderia'] },
    es_por_defecto: { type: 'boolean', description: 'true: aparece en la casa al iniciar y no se puede eliminar.' },
    estado: { type: 'string', enum: ['Prendido', 'Apagado/Conectado', 'Apagado/Desconectado'] },
    potencia_activa_kw: { type: 'number', description: 'Potencia de la ficha técnica en kW.' },
    consumo_standby_kw: { type: 'number', nullable: true, description: 'Consumo en espera en kW; puede ser null si no existe respaldo documental.' },
    horas_uso_diario: { type: 'number', description: 'Horas de uso por día según guía energética.' },
    carga_termica_kw: { type: 'number', description: 'Carga térmica estimada en kW térmicos estando Prendido; obligatoria, incluso si es una aproximación.' },
    fuente_documental: { type: 'string', description: 'Enlace o referencia de la ficha técnica.' },
  },
};

const respuestaError = { description: 'Error', content: { 'application/json': { schema: {
  type: 'object', properties: { error: { type: 'string' } } } } } };

const conAdmin = {
  security: [{ bearer: [] }],
  responses: { 401: respuestaError, 403: respuestaError },
};

export const documentoOpenApi = {
  openapi: '3.0.3',
  info: {
    title: 'Energy-Prediccion API',
    version: '1.0.0',
    description: 'Los valores de consumo y carga térmica son estimaciones del modelo KNN, no mediciones reales.',
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: { Electrodomestico: electrodomestico },
  },
  paths: {
    '/auth/login': {
      post: {
        tags: ['Autenticación'],
        summary: 'Inicia sesión y devuelve un JWT',
        requestBody: { required: true, content: { 'application/json': { schema: {
          type: 'object', required: ['correo', 'password'],
          properties: { correo: { type: 'string' }, password: { type: 'string' } } } } } },
        responses: { 200: { description: 'Token y datos del usuario' }, 401: respuestaError },
      },
    },
    '/electrodomesticos': {
      get: { tags: ['Catálogo'], summary: 'Lista el catálogo', responses: { 200: { description: 'Catálogo' } } },
      post: {
        tags: ['Catálogo'], summary: 'Crea un electrodoméstico y reentrena KNN (admin)', ...conAdmin,
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Electrodomestico' } } } },
        responses: { 201: { description: 'Creado' }, ...conAdmin.responses, 400: respuestaError },
      },
    },
    '/electrodomesticos/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      put: {
        tags: ['Catálogo'], summary: 'Actualiza un electrodoméstico y reentrena KNN (admin)', ...conAdmin,
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Electrodomestico' } } } },
        responses: { 200: { description: 'Actualizado' }, ...conAdmin.responses, 404: respuestaError },
      },
      delete: {
        tags: ['Catálogo'], summary: 'Elimina un electrodoméstico y reentrena KNN (admin)', ...conAdmin,
        responses: { 200: { description: 'Eliminado' }, ...conAdmin.responses, 404: respuestaError },
      },
    },
    '/predicciones': {
      post: {
        tags: ['Predicción'],
        summary: 'Estima energía (kWh) y carga térmica (kW) con KNN',
        requestBody: { required: true, content: { 'application/json': { schema: {
          type: 'object',
          properties: {
            dispositivos: { type: 'array', items: { type: 'object', properties: {
              id: { type: 'integer' },
              estado: { type: 'string', enum: ['Prendido', 'Apagado/Conectado', 'Apagado/Desconectado'] } } } },
            periodo: { type: 'object', properties: {
              unidad: { type: 'string', enum: ['minutos', 'dias', 'semanas', 'meses'] },
              cantidad: { type: 'number' } } },
          } } } } },
        responses: { 200: { description: 'Estimaciones por dispositivo y totales' }, 400: respuestaError, 503: respuestaError },
      },
    },
  },
};
