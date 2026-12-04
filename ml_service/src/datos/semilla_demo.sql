-- SEMILLA DE DEMOSTRACIÓN: solo para probar la app en local.
--
-- ESTOS VALORES SON FICTICIOS. No salen de ninguna ficha técnica ni guía energética,
-- así que no cumplen CONSTITUTION.md y NO deben llegar a la base de producción.
-- Cada fila lleva en fuente_documental el prefijo "DEMO" para poder borrarlas:
--   DELETE FROM electrodomesticos WHERE fuente_documental LIKE 'DEMO%';
--
-- Es idempotente: borra las filas DEMO anteriores antes de insertar.

DELETE FROM electrodomesticos WHERE fuente_documental LIKE 'DEMO%';

INSERT INTO electrodomesticos
  (nombre, zona_casa, es_por_defecto, estado,
   potencia_activa_kw, consumo_standby_kw, horas_uso_diario, carga_termica_kw, fuente_documental)
VALUES
  -- Vienen con la casa (no se pueden quitar)
  ('Nevera (demo)',          'cocina',     true,  'Prendido',          0.1500, 0.0050, 24.00, 0.1500, 'DEMO - valor ficticio, no es de ficha técnica'),
  ('Televisor (demo)',       'sala',       true,  'Apagado/Conectado', 0.1200, 0.0030,  4.00, 0.1100, 'DEMO - valor ficticio, no es de ficha técnica'),
  ('Lámpara (demo)',         'habitacion', true,  'Prendido',          0.0100, 0.0000,  5.00, 0.0080, 'DEMO - valor ficticio, no es de ficha técnica'),
  ('Computador (demo)',      'estudio',    true,  'Prendido',          0.2000, 0.0050,  6.00, 0.1800, 'DEMO - valor ficticio, no es de ficha técnica'),
  -- Catálogo para agregar con el camión
  ('Microondas (demo)',      'cocina',     false, 'Apagado/Conectado', 1.1000, 0.0030,  0.30, 0.9000, 'DEMO - valor ficticio, no es de ficha técnica'),
  ('Lavadora (demo)',        'lavanderia', false, 'Apagado/Conectado', 0.5000, 0.0020,  1.00, 0.3000, 'DEMO - valor ficticio, no es de ficha técnica'),
  ('Ventilador (demo)',      'habitacion', false, 'Prendido',          0.0500, 0.0000,  8.00, 0.0450, 'DEMO - valor ficticio, no es de ficha técnica'),
  ('Consola de juegos (demo)','sala',      false, 'Apagado/Conectado', 0.1500, 0.0010,  2.00, 0.1400, 'DEMO - valor ficticio, no es de ficha técnica');
