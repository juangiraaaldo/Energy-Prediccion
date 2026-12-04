"""API HTTP interna del servicio de Machine Learning.

Solo la consume el backend Express: toda petición debe traer el encabezado
X-Token-Interno con el valor de ML_TOKEN_INTERNO.
"""

import logging
import os
import secrets
from contextlib import asynccontextmanager
from typing import Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from src.datos.cargador import cargar_catalogo
from src.modelo_knn import reglas
from src.modelo_knn.modelo import DispositivoDesconocidoError, ModeloKNN, SinDatosError

load_dotenv()
registro = logging.getLogger("ml_service")
modelo = ModeloKNN(vecinos=int(os.getenv("KNN_VECINOS", "4")))


def reentrenar() -> int:
    filas = modelo.entrenar(cargar_catalogo())
    modelo.guardar()
    return filas


@asynccontextmanager
async def ciclo_de_vida(_app: FastAPI):
    # El modelo queda cargado en memoria para responder rápido (RNF-01).
    try:
        reentrenar()
    except Exception as error:  # sin datos o sin conexión: se intenta con el último guardado
        registro.warning("No se pudo entrenar al iniciar: %s", error)
        modelo.cargar()
    yield


app = FastAPI(title="Energy-Prediccion ML interno", lifespan=ciclo_de_vida)


def verificar_token(x_token_interno: str = Header(default="")) -> None:
    esperado = os.getenv("ML_TOKEN_INTERNO", "")
    if not esperado or not secrets.compare_digest(x_token_interno, esperado):
        raise HTTPException(status_code=401, detail="Token interno inválido.")


class DispositivoConsulta(BaseModel):
    id: int
    estado: Literal["Prendido", "Apagado/Conectado", "Apagado/Desconectado"]


class Periodo(BaseModel):
    unidad: Literal["minutos", "dias", "semanas", "meses"]
    cantidad: float = Field(gt=0, le=525600)


class ConsultaPrediccion(BaseModel):
    dispositivos: list[DispositivoConsulta] = Field(max_length=200)
    periodo: Periodo


@app.get("/salud")
def salud():
    return {"estado": "ok", "modelo_entrenado": modelo.entrenado}


@app.post("/predict", dependencies=[Depends(verificar_token)])
def predecir(consulta: ConsultaPrediccion):
    resultados = []
    for item in consulta.dispositivos:
        try:
            if item.estado == reglas.DESCONECTADO:
                # RN-01: desconectado aporta 0 aunque el modelo no esté entrenado.
                resultados.append({"id": item.id, "estado": item.estado, "potencia_kw": 0.0,
                                   "horas_operacion": 0.0, "energia_kwh": 0.0,
                                   "carga_termica_kw": 0.0})
                continue
            resultados.append(modelo.predecir(item.id, item.estado,
                                              consulta.periodo.unidad,
                                              consulta.periodo.cantidad))
        except SinDatosError as error:
            raise HTTPException(status_code=503, detail=str(error))
        except DispositivoDesconocidoError:
            raise HTTPException(status_code=404,
                                detail=f"El electrodoméstico {item.id} no está en el modelo.")
    return {
        "resultados": resultados,
        "total_energia_kwh": sum(r["energia_kwh"] for r in resultados),
        "total_carga_termica_kw": sum(r["carga_termica_kw"] for r in resultados),
        "periodo": consulta.periodo.model_dump(),
        "es_estimacion": True,
    }


@app.post("/retrain", dependencies=[Depends(verificar_token)])
def reentrenar_modelo():
    try:
        filas = reentrenar()
    except SinDatosError as error:
        return {"entrenado": False, "filas_entrenamiento": 0, "detalle": str(error)}
    except Exception:
        # El detalle queda en el registro del servicio, no en la respuesta (puede traer datos de conexión).
        registro.exception("Fallo al reentrenar")
        raise HTTPException(status_code=500,
                            detail="No se pudo reentrenar el modelo. Revisa los registros del servicio ML.")
    return {"entrenado": True, "filas_entrenamiento": filas}
