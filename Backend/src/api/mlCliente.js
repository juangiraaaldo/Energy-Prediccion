import axios from 'axios';
import { ErrorHttp } from './errores.js';

// Cliente HTTP interno hacia FastAPI (/predict y /retrain).
function cliente() {
  return axios.create({
    baseURL: process.env.ML_URL ?? 'http://localhost:8000',
    timeout: 10000,
    headers: { 'X-Token-Interno': process.env.ML_TOKEN_INTERNO ?? '' },
  });
}

export async function predecir(consulta) {
  try {
    const { data } = await cliente().post('/predict', consulta);
    return data;
  } catch (error) {
    if (error.response) {
      const estado = error.response.status === 401 ? 502 : error.response.status;
      throw new ErrorHttp(estado, error.response.data?.detail ?? 'El servicio de predicción rechazó la consulta.');
    }
    throw new ErrorHttp(503, 'El servicio de predicción no responde. Revisa que ml_service esté en ejecución.');
  }
}

/** Reentrena KNN. No lanza: el CRUD ya se guardó y solo se informa si el modelo quedó al día. */
export async function reentrenar() {
  try {
    const { data } = await cliente().post('/retrain');
    return { modelo_actualizado: Boolean(data.entrenado), detalle: data.detalle ?? null };
  } catch (error) {
    console.error('Fallo al reentrenar el modelo KNN:', error.message);
    return { modelo_actualizado: false, detalle: 'No se pudo contactar al servicio de predicción.' };
  }
}
