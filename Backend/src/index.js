import { crearApp } from './app.js';

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET. Copia .env.example a .env y complétalo.');
  process.exit(1);
}

const puerto = Number(process.env.PORT ?? 3000);
crearApp().listen(puerto, () => {
  console.log(`API en http://localhost:${puerto} — Swagger en /api-docs`);
});
