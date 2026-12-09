"""Reglas de negocio RN-01 (estados del dispositivo) de PROJECT_SPEC.md.

- Prendido: usa potencia_activa_kw y emite carga_termica_kw.
- Apagado/Conectado: deja de sumar la potencia activa y usa solo consumo_standby_kw;
  la carga térmica es proporcional al consumo en espera.
- Apagado/Desconectado: 0 kW, 0 kWh y 0 kW térmicos.
"""

import math

PRENDIDO = "Prendido"
CONECTADO = "Apagado/Conectado"
DESCONECTADO = "Apagado/Desconectado"
ESTADOS = (PRENDIDO, CONECTADO, DESCONECTADO)

DIAS_POR_UNIDAD = {"dias": 1, "semanas": 7, "meses": 30}


def _valor_opcional(dispositivo: dict, campo: str) -> float:
    valor = dispositivo.get(campo)
    if valor is None:
        return 0.0
    numero = float(valor)
    return numero if math.isfinite(numero) else 0.0


def potencia_segun_estado(dispositivo: dict, estado: str) -> float:
    """Potencia eléctrica (kW) que aporta el dispositivo en el estado dado."""
    if estado == PRENDIDO:
        return float(dispositivo["potencia_activa_kw"])
    if estado == CONECTADO:
        return _valor_opcional(dispositivo, "consumo_standby_kw")
    if estado == DESCONECTADO:
        return 0.0
    raise ValueError(f"Estado desconocido: {estado}")


def carga_termica_segun_estado(dispositivo: dict, estado: str) -> float:
    """Carga térmica (kW térmicos) según el estado."""
    valor = dispositivo.get("carga_termica_kw")
    if valor is None or not math.isfinite(float(valor)) or float(valor) < 0:
        raise ValueError("carga_termica_kw debe ser un número finito no negativo.")
    carga = float(valor)
    if estado == PRENDIDO:
        return carga
    if estado == CONECTADO:
        activa = float(dispositivo["potencia_activa_kw"])
        standby = _valor_opcional(dispositivo, "consumo_standby_kw")
        return carga * standby / activa if activa > 0 else 0.0
    if estado == DESCONECTADO:
        return 0.0
    raise ValueError(f"Estado desconocido: {estado}")


def horas_de_operacion(dispositivo: dict, estado: str, unidad: str, cantidad: float) -> float:
    """Horas durante las que el dispositivo consume en el periodo pedido.

    En minutos (gráfica en vivo) se cuenta el tiempo transcurrido tal cual.
    En proyecciones (días, semanas, meses) un dispositivo Prendido funciona sus
    horas_uso_diario documentadas por día y uno en espera las 24 horas.
    """
    if estado == DESCONECTADO:
        return 0.0
    if unidad == "minutos":
        return cantidad / 60.0
    dias = cantidad * DIAS_POR_UNIDAD[unidad]
    if estado == PRENDIDO:
        return float(dispositivo["horas_uso_diario"]) * dias
    return 24.0 * dias
