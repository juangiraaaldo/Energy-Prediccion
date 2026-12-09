"""Pruebas unitarias de las reglas RN-01 y del modelo KNN.

Los números de este archivo son valores de prueba para verificar el código;
no son datos de electrodomésticos reales ni se usan en la aplicación.
"""

import unittest

import pandas as pd

from src.datos.cargador import limpiar_catalogo
from src.modelo_knn import reglas
from src.modelo_knn.modelo import DispositivoDesconocidoError, ModeloKNN, SinDatosError

CATALOGO_PRUEBA = pd.DataFrame([
    {"id": 1, "nombre": "prueba A", "zona_casa": "sala", "potencia_activa_kw": 1.0,
     "consumo_standby_kw": 0.01, "horas_uso_diario": 2.0, "carga_termica_kw": 0.8,
     "fuente_documental": "fixture de prueba"},
    {"id": 2, "nombre": "prueba B", "zona_casa": "cocina", "potencia_activa_kw": 0.2,
     "consumo_standby_kw": 0.002, "horas_uso_diario": 24.0, "carga_termica_kw": 0.15,
     "fuente_documental": "fixture de prueba"},
])


class PruebasReglas(unittest.TestCase):
    def setUp(self):
        self.dispositivo = CATALOGO_PRUEBA.to_dict("records")[0]

    def test_prendido_usa_potencia_activa(self):
        self.assertEqual(reglas.potencia_segun_estado(self.dispositivo, reglas.PRENDIDO), 1.0)

    def test_conectado_usa_solo_standby(self):
        self.assertEqual(reglas.potencia_segun_estado(self.dispositivo, reglas.CONECTADO), 0.01)
        self.assertAlmostEqual(
            reglas.carga_termica_segun_estado(self.dispositivo, reglas.CONECTADO), 0.008)

    def test_desconectado_es_cero(self):
        self.assertEqual(reglas.potencia_segun_estado(self.dispositivo, reglas.DESCONECTADO), 0)
        self.assertEqual(reglas.carga_termica_segun_estado(self.dispositivo, reglas.DESCONECTADO), 0)
        self.assertEqual(reglas.horas_de_operacion(self.dispositivo, reglas.DESCONECTADO, "dias", 3), 0)

    def test_standby_nulo_se_trata_como_no_disponible(self):
        incompleto = {**self.dispositivo, "consumo_standby_kw": float("nan"),
                      "carga_termica_kw": 0.8}
        self.assertEqual(reglas.potencia_segun_estado(incompleto, reglas.CONECTADO), 0)

    def test_carga_termica_nula_o_no_finita_se_rechaza(self):
        for carga in (None, float("nan"), -0.1):
            with self.subTest(carga=carga):
                incompleto = {**self.dispositivo, "carga_termica_kw": carga}
                with self.assertRaises(ValueError):
                    reglas.carga_termica_segun_estado(incompleto, reglas.PRENDIDO)

    def test_horas_de_proyeccion(self):
        self.assertEqual(reglas.horas_de_operacion(self.dispositivo, reglas.PRENDIDO, "semanas", 1), 14)
        self.assertEqual(reglas.horas_de_operacion(self.dispositivo, reglas.CONECTADO, "dias", 1), 24)
        self.assertEqual(reglas.horas_de_operacion(self.dispositivo, reglas.PRENDIDO, "minutos", 30), 0.5)


class PruebasCargador(unittest.TestCase):
    def test_descarta_filas_sin_fuente_o_incompletas(self):
        sucio = pd.concat([CATALOGO_PRUEBA, pd.DataFrame([
            {**CATALOGO_PRUEBA.iloc[0].to_dict(), "id": 3, "fuente_documental": " "},
        ])])
        self.assertEqual(list(limpiar_catalogo(sucio)["id"]), [1, 2])

    def test_descarta_carga_termica_nula(self):
        fila = CATALOGO_PRUEBA.iloc[0].to_dict()
        fila["id"] = 3
        fila["carga_termica_kw"] = None
        resultado = limpiar_catalogo(pd.DataFrame([fila]))
        self.assertEqual(list(resultado["id"]), [])

    def test_modelo_entrena_con_standby_nulo(self):
        catalogo = CATALOGO_PRUEBA.copy()
        catalogo.loc[0, "consumo_standby_kw"] = None
        limpio = limpiar_catalogo(catalogo)
        modelo = ModeloKNN()
        modelo.entrenar(limpio)
        resultado = modelo.predecir(1, reglas.CONECTADO, "minutos", 60)
        self.assertEqual(resultado["carga_termica_kw"], 0)


class PruebasModelo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.modelo = ModeloKNN(vecinos=4)
        cls.modelo.entrenar(CATALOGO_PRUEBA)

    def test_estima_energia_cercana_a_potencia_por_tiempo(self):
        resultado = self.modelo.predecir(1, reglas.PRENDIDO, "minutos", 60)
        self.assertAlmostEqual(resultado["energia_kwh"], 1.0, delta=0.05)
        self.assertAlmostEqual(resultado["carga_termica_kw"], 0.8, delta=0.05)

    def test_estima_proyeccion_en_dias(self):
        resultado = self.modelo.predecir(2, reglas.PRENDIDO, "dias", 1)
        self.assertAlmostEqual(resultado["energia_kwh"], 4.8, delta=4.8 * 0.05)

    def test_desconectado_no_consume(self):
        resultado = self.modelo.predecir(1, reglas.DESCONECTADO, "dias", 30)
        self.assertEqual(resultado["energia_kwh"], 0)
        self.assertEqual(resultado["carga_termica_kw"], 0)

    def test_id_desconocido(self):
        with self.assertRaises(DispositivoDesconocidoError):
            self.modelo.predecir(99, reglas.PRENDIDO, "minutos", 1)

    def test_catalogo_vacio(self):
        with self.assertRaises(SinDatosError):
            ModeloKNN().entrenar(CATALOGO_PRUEBA.iloc[0:0])


if __name__ == "__main__":
    unittest.main()
