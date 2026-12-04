"""Modelo predictivo K-Nearest Neighbors (único algoritmo autorizado).

Entrenamiento: por cada electrodoméstico del catálogo y cada estado con consumo
(Prendido y Apagado/Conectado) se genera una malla de duraciones entre 1 minuto
y 31 días. Variables de entrada: log10 de la potencia según el estado (kW) y
log10 de las horas de operación. Salidas: log10 de la energía (kWh) y la carga
térmica (kW). Las entradas se normalizan con StandardScaler antes del KNN.

Apagado/Desconectado no pasa por el modelo: la regla RN-01 fija su aporte en 0.
"""

from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from src.modelo_knn import reglas

RUTA_MODELO = Path(__file__).resolve().parents[2] / "modelos" / "modelo_knn.joblib"
MALLA_HORAS = np.geomspace(1 / 60, 24 * 31, 200)


class SinDatosError(RuntimeError):
    """El catálogo no tiene electrodomésticos con datos documentados."""


class DispositivoDesconocidoError(KeyError):
    """Se pidió una predicción para un id que no está en el catálogo entrenado."""


def construir_dataset(catalogo: pd.DataFrame) -> tuple[np.ndarray, np.ndarray]:
    """Arma X (entradas) e y (salidas) a partir del catálogo documentado."""
    entradas, salidas = [], []
    for dispositivo in catalogo.to_dict("records"):
        for estado in (reglas.PRENDIDO, reglas.CONECTADO):
            potencia = reglas.potencia_segun_estado(dispositivo, estado)
            if potencia <= 0:
                continue
            carga = reglas.carga_termica_segun_estado(dispositivo, estado)
            for horas in MALLA_HORAS:
                entradas.append([np.log10(potencia), np.log10(horas)])
                salidas.append([np.log10(potencia * horas), carga])
    return np.array(entradas), np.array(salidas)


class ModeloKNN:
    def __init__(self, vecinos: int = 4):
        self.vecinos = vecinos
        self.tuberia = None
        self.catalogo: dict[int, dict] = {}

    @property
    def entrenado(self) -> bool:
        return self.tuberia is not None

    def entrenar(self, catalogo: pd.DataFrame) -> int:
        """Entrena con el catálogo vigente y devuelve cuántas filas usó."""
        entradas, salidas = construir_dataset(catalogo)
        if len(entradas) == 0:
            self.tuberia = None
            self.catalogo = {}
            raise SinDatosError(
                "No hay electrodomésticos con ficha técnica registrada para entrenar el modelo."
            )
        vecinos = min(self.vecinos, len(entradas))
        tuberia = make_pipeline(
            StandardScaler(), KNeighborsRegressor(n_neighbors=vecinos, weights="distance")
        )
        tuberia.fit(entradas, salidas)
        self.tuberia = tuberia
        self.catalogo = {int(d["id"]): d for d in catalogo.to_dict("records")}
        return len(entradas)

    def predecir(self, id_dispositivo: int, estado: str, unidad: str, cantidad: float) -> dict:
        """Estima energía (kWh) y carga térmica (kW) de un dispositivo en un periodo."""
        if not self.entrenado:
            raise SinDatosError("El modelo aún no está entrenado.")
        dispositivo = self.catalogo.get(id_dispositivo)
        if dispositivo is None:
            raise DispositivoDesconocidoError(id_dispositivo)

        potencia = reglas.potencia_segun_estado(dispositivo, estado)
        horas = reglas.horas_de_operacion(dispositivo, estado, unidad, cantidad)
        resultado = {
            "id": id_dispositivo,
            "estado": estado,
            "potencia_kw": potencia,
            "horas_operacion": horas,
            "energia_kwh": 0.0,
            "carga_termica_kw": 0.0,
        }
        if potencia <= 0 or horas <= 0:
            return resultado

        entrada = np.array([[np.log10(potencia), np.log10(horas)]])
        log_energia, carga = self.tuberia.predict(entrada)[0]
        resultado["energia_kwh"] = float(10**log_energia)
        resultado["carga_termica_kw"] = max(float(carga), 0.0)
        return resultado

    def guardar(self, ruta: Path = RUTA_MODELO) -> None:
        ruta.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump({"tuberia": self.tuberia, "catalogo": self.catalogo}, ruta)

    def cargar(self, ruta: Path = RUTA_MODELO) -> bool:
        if not ruta.exists():
            return False
        contenido = joblib.load(ruta)
        self.tuberia = contenido["tuberia"]
        self.catalogo = contenido["catalogo"]
        return True
