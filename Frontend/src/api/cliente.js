import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  timeout: 15000,
});

/** Traduce cualquier fallo de red o de la API a un mensaje que el usuario pueda entender. */
export function mensajeDeError(error) {
  if (error.response?.data?.error) return error.response.data.error;
  if (error.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Intenta de nuevo.';
  return 'No hay conexión con el servidor. Revisa que el backend esté en ejecución.';
}

const conToken = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const obtenerCatalogo = () => api.get('/electrodomesticos').then((r) => r.data);

export const predecir = (dispositivos, periodo) =>
  api.post('/predicciones', { dispositivos, periodo }).then((r) => r.data);

export const iniciarSesion = (correo, password) =>
  api.post('/auth/login', { correo, password }).then((r) => r.data);

export const crearElectrodomestico = (token, datos) =>
  api.post('/electrodomesticos', datos, conToken(token)).then((r) => r.data);

export const actualizarElectrodomestico = (token, id, datos) =>
  api.put(`/electrodomesticos/${id}`, datos, conToken(token)).then((r) => r.data);

export const eliminarElectrodomestico = (token, id) =>
  api.delete(`/electrodomesticos/${id}`, conToken(token)).then((r) => r.data);
