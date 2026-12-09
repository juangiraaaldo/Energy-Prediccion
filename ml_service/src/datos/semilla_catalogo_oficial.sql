-- Catálogo inicial de aproximaciones técnicas.
-- Los valores pueden venir de rangos oficiales o de tablas comerciales explícitas.
-- Nunca se presentan como mediciones de un modelo real específico.

DELETE FROM electrodomesticos
WHERE fuente_documental LIKE 'APROXIMACION:%';

INSERT INTO electrodomesticos
  (nombre, zona_casa, es_por_defecto, estado,
   potencia_activa_kw, consumo_standby_kw, horas_uso_diario,
   carga_termica_kw, fuente_documental)
VALUES
  ('Lampara LED inteligente (rango IEA 4E)',
   'habitacion',
   true,
   'Prendido',
   0.0100,
   0.001425,
   1.50,
   0.0100,
   'APROXIMACION: potencia de bombilla LED de Voltaris, https://voltaris.co/cuanto-consume; standby y uso diario de IEA 4E SSL Annex, https://www.iea-4e.org/ssl/our-work/standby-of-smart-lamps-first-report/; carga térmica estimada con factor 1:1 de la potencia activa, no medida del modelo'),
  ('Nevera/refrigerador (aproximado)',
   'cocina', true, 'Prendido', 0.1500, 0.0000, 24.00, 0.1500,
   'APROXIMACION: Voltaris, tabla pública de consumo por hora, https://voltaris.co/cuanto-consume; standby 0.0000 kW asumido por falta de referencia categórica, no medido del modelo; carga térmica estimada con factor 1:1 de la potencia activa'),
  ('Televisor/Smart TV (aproximado)',
   'sala', true, 'Prendido', 0.1000, 0.00095, 4.00, 0.1000,
   'APROXIMACION: potencia de Voltaris, https://voltaris.co/cuanto-consume; standby 0.95 W de la tabla de referencias suministrada para el proyecto; no corresponde al promedio histórico de 6.4 W de DOE/LBNL LBNL-45967, https://www.osti.gov/biblio/793739; carga térmica estimada con factor 1:1, no medida del modelo'),
  ('Computador de escritorio (aproximado)',
   'estudio', true, 'Prendido', 0.2000, 0.00270, 6.00, 0.0550,
   'APROXIMACION: potencia de Voltaris, https://voltaris.co/cuanto-consume; standby 2.70 W de la tabla de referencias suministrada para el proyecto; no corresponde al promedio histórico de 1.2 W de DOE/LBNL LBNL-45967, https://www.osti.gov/biblio/793739; carga térmica promedio continua de computador 55 W, ASHRAE Fundamentals Handbook 2001, capítulo 29, tabla 8, https://timomarquez.wordpress.com/wp-content/uploads/2011/08/calorequipos.pdf'),
  ('Microondas (aproximado)',
   'cocina', false, 'Apagado/Conectado', 1.1000, 0.00150, 0.30, 1.0000,
   'APROXIMACION: potencia de Voltaris, https://voltaris.co/cuanto-consume; standby 1.50 W de la tabla de referencias suministrada para el proyecto; no corresponde al promedio histórico de 2.8 W de DOE/LBNL LBNL-45967, https://www.osti.gov/biblio/793739; valor central de carga térmica recomendada 600-1400 W para microondas residencial de 30 L sin campana, ASHRAE Fundamentals Handbook 2001, capítulo 29, tabla 5, https://timomarquez.wordpress.com/wp-content/uploads/2011/08/calorequipos.pdf'),
  ('Lavadora (aproximada)',
   'lavanderia', false, 'Apagado/Conectado', 0.8000, 0.00235, 1.00, 0.8000,
   'APROXIMACION: Voltaris, tabla pública de consumo por hora, https://voltaris.co/cuanto-consume; standby 2.35 W de la tabla de referencias suministrada para el proyecto; fuente primaria específica no incluida; carga térmica estimada con factor 1:1, no medida del modelo'),
  ('Ventilador (aproximado)',
   'habitacion', false, 'Prendido', 0.0700, 0.0000, 8.00, 0.0700,
   'APROXIMACION: Voltaris, tabla pública de consumo por hora, https://voltaris.co/cuanto-consume; standby 0.0000 kW asumido por falta de referencia categórica, no medido del modelo; carga térmica estimada con factor 1:1 de la potencia activa'),
  ('Consola de videojuegos (aproximada)',
   'sala', false, 'Apagado/Conectado', 0.1800, 0.00170, 2.00, 0.1800,
   'APROXIMACION: Voltaris, tabla pública de consumo por hora, https://voltaris.co/cuanto-consume; standby 1.70 W de la tabla de referencias suministrada para el proyecto; fuente primaria específica no incluida; carga térmica estimada con factor 1:1, no medida del modelo');
