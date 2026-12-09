"""Lectura del catálogo de electrodomésticos desde PostgreSQL (Supabase).

Solo se aceptan registros con todos los datos técnicos y su fuente documental,
tal como exige CONSTITUTION.md (sección 1.4).
"""

import os

import pandas as pd
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine, make_url

COLUMNAS_REQUERIDAS = [
    "potencia_activa_kw",
    "horas_uso_diario",
    "carga_termica_kw",
]

COLUMNAS_OPCIONALES = [
    "consumo_standby_kw",
]

_motor: Engine | None = None


def obtener_motor() -> Engine:
    """Crea una sola conexión reutilizable a partir de DATABASE_URL."""
    global _motor
    if _motor is None:
        url = os.getenv("DATABASE_URL")
        if not url:
            raise RuntimeError("Falta la variable de entorno DATABASE_URL.")
        # El driver instalado es psycopg2; fija el controlador para ambas formas de URL.
        sqlalchemy_url = make_url(url)
        if sqlalchemy_url.drivername in ("postgresql", "postgres"):
            sqlalchemy_url = sqlalchemy_url.set(drivername="postgresql+psycopg2")
        # Supabase exige SSL; en una base local no aplica.
        local = "localhost" in url or "127.0.0.1" in url
        argumentos = {} if local or "sslmode=" in url else {"sslmode": "require"}
        _motor = create_engine(sqlalchemy_url, pool_pre_ping=True, connect_args=argumentos)
    return _motor


def limpiar_catalogo(catalogo: pd.DataFrame) -> pd.DataFrame:
    """Convierte las columnas a número y descarta filas incompletas o sin fuente."""
    datos = catalogo.copy()
    for columna in COLUMNAS_REQUERIDAS + COLUMNAS_OPCIONALES:
        datos[columna] = pd.to_numeric(datos[columna], errors="coerce")

    tiene_fuente = datos["fuente_documental"].fillna("").str.strip() != ""
    completos = datos[COLUMNAS_REQUERIDAS].notna().all(axis=1)
    validos = datos[
        tiene_fuente
        & completos
        & (datos["potencia_activa_kw"] > 0)
        & (datos["carga_termica_kw"] >= 0)
    ].copy()
    for columna in COLUMNAS_OPCIONALES:
        invalidas = datos[columna].notna() & (datos[columna] < 0)
        validos.loc[validos.index.isin(datos.index[invalidas]), columna] = float("nan")
    return validos.reset_index(drop=True)


def cargar_catalogo() -> pd.DataFrame:
    """Lee el catálogo vigente de la tabla electrodomesticos."""
    consulta = text(
        """
        SELECT id, nombre, zona_casa, potencia_activa_kw, consumo_standby_kw,
               horas_uso_diario, carga_termica_kw, fuente_documental
        FROM electrodomesticos
        """
    )
    with obtener_motor().connect() as conexion:
        catalogo = pd.read_sql(consulta, conexion)
    return limpiar_catalogo(catalogo)
