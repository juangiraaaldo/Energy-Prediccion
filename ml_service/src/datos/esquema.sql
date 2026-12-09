-- Esquema de base de datos de Energy-Prediccion (PostgreSQL / Supabase).
-- Ejecutar en el editor SQL de Supabase antes de iniciar los servicios.

CREATE TABLE IF NOT EXISTS usuarios (
  id            SERIAL PRIMARY KEY,
  correo        VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  rol           VARCHAR(20)  NOT NULL DEFAULT 'usuario'
                CHECK (rol IN ('admin', 'usuario')),
  creado_en     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS electrodomesticos (
  id                  SERIAL PRIMARY KEY,
  nombre              VARCHAR(120)  NOT NULL,
  zona_casa           VARCHAR(40)   NOT NULL
                      CHECK (zona_casa IN ('sala', 'cocina', 'habitacion', 'estudio', 'lavanderia')),
  es_por_defecto      BOOLEAN       NOT NULL DEFAULT false,
  -- Estado inicial con el que el dispositivo aparece en la casa.
  estado              VARCHAR(30)   NOT NULL DEFAULT 'Apagado/Conectado'
                      CHECK (estado IN ('Prendido', 'Apagado/Conectado', 'Apagado/Desconectado')),
  -- Potencia eléctrica (kW), nunca energía (kWh).
  potencia_activa_kw  NUMERIC(8, 4) NOT NULL CHECK (potencia_activa_kw > 0),
  consumo_standby_kw  NUMERIC(9, 6) NULL CHECK (consumo_standby_kw >= 0),
  horas_uso_diario    NUMERIC(5, 2) NOT NULL CHECK (horas_uso_diario >= 0 AND horas_uso_diario <= 24),
  -- Carga térmica en kW térmicos cuando el dispositivo está Prendido.
  carga_termica_kw    NUMERIC(8, 4) NOT NULL CHECK (carga_termica_kw >= 0),
  fuente_documental   TEXT          NOT NULL CHECK (length(trim(fuente_documental)) > 0),
  actualizado_en      TIMESTAMPTZ   NOT NULL DEFAULT now(),
  CONSTRAINT standby_no_supera_activa CHECK (consumo_standby_kw <= potencia_activa_kw)
);

-- Conserva el standby opcional y estima los NULL térmicos heredados con factor 1:1
-- respecto a la potencia activa antes de exigir el campo.
UPDATE electrodomesticos
SET carga_termica_kw = potencia_activa_kw
WHERE carga_termica_kw IS NULL;

ALTER TABLE electrodomesticos
  ALTER COLUMN consumo_standby_kw TYPE NUMERIC(9, 6),
  ALTER COLUMN consumo_standby_kw DROP NOT NULL,
  ALTER COLUMN carga_termica_kw SET NOT NULL;
