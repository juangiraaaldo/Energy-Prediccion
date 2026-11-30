# PLAN.md — Energy-Prediccion

> **Etapa SDD:** 4. Planificación  
> **Propósito:** explicar cómo se implementarán los requisitos aprobados.

| Campo | Valor |
|---|---|
| Proyecto | Energy.Prediccion |
| Versión | 1.0 |
| Responsable | Juan José Giraldo, Juan Andrés Isaza |
| Fecha | 2026-11-30 |
| Estado | Borrador |

## 1. Objetivo del plan

Definir la implementación técnica del aplicativo web **Energy-Prediccion** bajo una arquitectura modular de tres capas (Frontend en React + MUI + Highcharts + React Three Fiber, Backend en Node.js/Express + Swagger y servicio ML interno en Python/FastAPI con KNN, `pandas`, `numpy` y `Scikit-learn`), persistiendo usuarios y catálogo respaldado en PostgreSQL (Supabase) y desplegando en Vercel y Render.

## 2. Documentos de referencia

- `CONSTITUTION.md` — versión 1.0 
- `PROJECT_SPEC.md` — versión 1.0
- Decisiones acordadas: uso de React Three Fiber, carga térmica (`kW`), energía acumulada (`kWh`) en el eje Y de la gráfica de líneas (hasta 60 min), cambio de estados (`Prendido`, `Apagado/Conectado`, `Apagado/Desconectado`), entrega agrupada en camión con zona automática y despliegue en Vercel, Render y Supabase.

## 3. Tecnologías y dependencias

| Tecnología | Uso | Versión acordada |
|---|---|---|
| JavaScript (Node.js / Express) | Backend principal, API REST, auth JWT/bcrypt y Swagger | LTS / vigente en proyecto |
| React + MUI | Interfaz web y componentes visuales con paleta oficial | Vigente en proyecto |
| Highcharts | KPI total (`kWh`), gráfica de líneas (hasta 60 min) y barras | Vigente en proyecto |
| React Three Fiber | Escena 3D de la casa, estados, carga térmica y entrega | Vigente en proyecto |
| Python + FastAPI | API HTTP interna (`/predict`, `/retrain`) y lógica ML | Vigente en proyecto |
| pandas, numpy, Scikit-learn | Preparación/normalización de dataset y modelo KNN | Vigente en proyecto |
| PostgreSQL (Supabase) | Base de datos relacional (`pg` en Express; `SQLAlchemy` + `psycopg2-binary` en Python) | Vigente en proyecto |

- **Dependencias adicionales:** `cors`, `dotenv`, `express-validator`, `swagger-ui-express`, `swagger-jsdoc`, `bcrypt`, `jsonwebtoken`, `axios`, `three`, `@react-three/drei`, `highcharts-react-official`, `uvicorn`, `pydantic`, `joblib`, `python-dotenv`.
- **Justificación:** Necesarias para validación de entradas, documentación Swagger, hashing/JWT, conexión HTTP entre capas, escena 3D, gráficas Highcharts, API interna FastAPI y serialización del modelo KNN.

## 4. Arquitectura técnica

- **Arquitectura:** Modular por funcionalidades (*feature-based*) con separación en tres capas: Frontend, Backend Express y Servicio ML en Python (FastAPI).
- **Justificación:** Mantiene separadas la presentación 3D/dashboard, la seguridad/CRUD/API y el procesamiento de datos/entrenamiento KNN, evitando mezclar responsabilidades.
- **Componentes:** Frontend (`React`, `MUI`, `Highcharts`, `React Three Fiber`), Backend (`Node.js`, `Express`, `Swagger`, `bcrypt`, `JWT`), Servicio ML (`Python`, `FastAPI`, `pandas`, `numpy`, `Scikit-learn`, `SQLAlchemy`, `psycopg2-binary`) y Base de datos (`PostgreSQL` en `Supabase`).
- **Comunicación entre componentes:** El Frontend consume el Backend Express vía HTTP/JSON; el Backend Express consulta y reentrena el servicio Python vía API HTTP interna (`/predict`, `/retrain`); ambos acceden a PostgreSQL en Supabase según su responsabilidad (Express para CRUD/auth y Python vía SQLAlchemy para lectura del dataset).

## 5. Estructura de carpetas

```text
Energy-Prediccion/
├── CONSTITUTION.md
├── PROJECT_SPEC.md
├── PLAN.md
├── TASKS.md
├── README.md
├── Backend/
│   └── src/
│       ├── api/
│       ├── auth/
│       └── dispositivos/
├── ml_service/
│   └── src/
│       ├── datos/
│       ├── modelo_knn/
│       └── api/
└── Frontend/
    └── src/
        ├── escena_3d/
        ├── dashboard/
        ├── dispositivos/
        └── admin/
```

## 6. Módulos y responsabilidades

### Módulo 1 — Escena 3D, Entrega y Dashboard (Frontend)

- **Responsabilidad:** Renderizar la casa 3D en React Three Fiber, gestionar estados y eliminación de dispositivos agregados, animar camión y persona simulada con asignación automática de zona y agrupación de pedidos, y mostrar el dashboard en Highcharts.
- **Entradas:** Estado inicial de dispositivos por defecto, catálogo disponible, acciones de cambio de estado, agregar/eliminar dispositivos, selección de horizonte temporal y estimaciones de consumo/carga térmica.
- **Procesamiento:** Sincronización de estado en React, cola de entrega en el mismo camión antes de su llegada, ubicación por zona automática, cálculo/representación progresiva de kWh acumulados hasta 60 minutos y renderizado con paleta azul/amarillo sobre fondo negro/gris.
- **Salidas:** Escena 3D actualizada, dashboard Highcharts (KPI en kWh, líneas hasta 60 min, barras) y aviso claro de que son estimaciones.
- **Requisitos relacionados:** RF-01, RF-02, RF-03, RNF-01, RNF-03, RNF-05

### Módulo 2 — API, Seguridad y Persistencia (Backend Express + PostgreSQL)

- **Responsabilidad:** Exponer endpoints documentados con Swagger, autenticar con JWT y bcrypt, aplicar control de acceso por rol admin, persistir datos en PostgreSQL (Supabase) y coordinar con FastAPI.
- **Entradas:** Credenciales de acceso, tokens JWT, solicitudes de consulta/predicción y payloads del CRUD de electrodomésticos.
- **Procesamiento:** Verificación de JWT y rol admin, validación de datos y unidades, operaciones CRUD en PostgreSQL y llamadas HTTP internas a /predict y /retrain de FastAPI.
- **Salidas:** Respuestas JSON/HTTP (incluyendo 401/403 ante accesos no autorizados), documentación interactiva en Swagger y disparo de reentrenamiento del modelo KNN.
- **Requisitos relacionados:** RF-04, RNF-01, RNF-02, RNF-04, RNF-05

### Módulo 3 — Dataset y Modelo Predictivo KNN (Python + FastAPI)

- **Responsabilidad:** Preparar y normalizar el dataset respaldado en fichas técnicas/guías, entrenar/reentrenar el modelo KNN (Scikit-learn) y calcular estimaciones de energía (kWh) y carga térmica (kW).
- **Entradas:** Registros del catálogo desde PostgreSQL vía SQLAlchemy/psycopg2-binary y solicitudes internas de predicción o reentrenamiento desde Express.
- **Procesamiento:** Limpieza y normalización con pandas y numpy, aplicación de reglas por estado (Prendido usa potencia_activa_kw; Apagado/Conectado deja de sumar potencia activa y usa consumo_standby_kw; Apagado/Desconectado entrega 0 kW, 0 kWh y 0 kW térmicos) y consulta/entrenamiento con KNN.
- **Salidas:** Estimaciones de consumo (kWh) y carga térmica (kW), y confirmación de reentrenamiento del modelo KNN.
- **Requisitos relacionados:** RF-01, RF-02, RF-03, RF-04, RNF-01, RNF-04

## 7. Flujo técnico

1. Recepción de entrada en el Frontend (carga inicial, cambio de estado, agregado/eliminación de dispositivos, cambio de periodo o acción admin).
2. Validación de permisos (JWT/rol en rutas admin) y validación de datos/unidades en Backend Express.
3. Procesamiento en Python/FastAPI mediante pandas, numpy y modelo KNN (Scikit-learn) para estimar kWh y carga térmica (kW), o reentrenar tras cambios en el catálogo.
4. Integración entre capas vía API REST (Express) y API HTTP interna (FastAPI) con persistencia en PostgreSQL (Supabase).
5. Presentación visual en React Three Fiber y Highcharts (y persistencia en Supabase para catálogo/usuarios).


## 8. Diseño de datos

| Dato | Tipo | Origen | Destino |
|---|---|---|---|
| `id`, `nombre`, `zona_casa`, `es_por_defecto`, `estado` | Texto / Booleano / Entero | Catálogo y simulación en app | PostgreSQL (`electrodomesticos`) y estado Frontend |
| `potencia_activa_kw`, `consumo_standby_kw`, `horas_uso_diario`, `carga_termica_kw`, `fuente_documental` | Decimal / Texto | Fichas técnicas oficiales y guías | PostgreSQL (`electrodomesticos`), `pandas`/`numpy` y KNN |
| `horizonte_dias`, `energia_consumida_kwh`, `carga_termica_total_kw` | Entero / Decimal | Modelo KNN (`ml_service`) | Backend Express y Dashboard Highcharts / 3D |
| `id`, `correo`, `password_hash`, `rol` | Entero/UUID / Texto | Registro/administración de usuarios | PostgreSQL (`usuarios`) y middleware JWT |

- **Persistencia:** PostgreSQL alojado en **Supabase** para catálogo, respaldo documental y usuarios; estado de simulación y sesión en la aplicación web.
- **Validaciones:** Campos obligatorios, valores numéricos coherentes con su unidad (`kW` vs. `kWh`), `0` en `Apagado/Desconectado`, hash `bcrypt` en contraseñas, verificación JWT/rol `admin` en backend y secretos en variables de entorno.

## 9. Diseño de interfaz

- **Tipo:** web
- **Pantallas:** Vista principal de simulación con casa 3D (React Three Fiber) y dashboard (Highcharts), más vista/modal de acceso y administración del catálogo para rol admin.
- **Controles principales:** Selectores de estado (Prendido, Apagado/Conectado, Apagado/Desconectado), selector de dispositivos para agregar y botón de implementar, botón de eliminar solo en dispositivos agregados, selector de periodo (hasta 60 min o días/semanas/meses) y formularios CRUD admin.
- **Interacciones:** Al iniciar se muestran los electrodomésticos por defecto en sus estados iniciales; al agregar dispositivos llega un camión, deja paquetes en la entrada y la persona simulada los coloca en su zona automática (agrupando en el mismo camión los que se sumen antes de su llegada); al cambiar estados o periodos se actualizan kWh y carga térmica en 3D y Highcharts.

## 10. Fases de implementación

### Fase 1 — Preparación

- **Objetivo:** Establecer estructura del proyecto, respaldo documental de datos energéticos/térmicos y base de datos en Supabase.
- **Actividades:** Crear carpetas y `.env.example`, recopilar fichas técnicas/guías oficiales y crear tablas/semilla en PostgreSQL (Supabase).
- **Entregable:** Estructura base, dataset respaldado y esquema PostgreSQL operativo.

### Fase 2 — Núcleo funcional

- **Objetivo:** Implementar el servicio KNN en Python/FastAPI y el backend Node.js/Express con Swagger, `bcrypt`, JWT y control de roles.
- **Actividades:** Conectar `ml_service` con SQLAlchemy/`psycopg2-binary`, normalizar datos con `pandas`/`numpy`, entrenar/consultar KNN, exponer `/predict` y `/retrain`, y construir endpoints públicos/admin en Express con Swagger.
- **Entregable:** API Express documentada en Swagger integrada por HTTP interno con el servicio KNN en FastAPI.

### Fase 3 — Interfaz e integración

- **Objetivo:** Construir el frontend en React + MUI + React Three Fiber + Highcharts conectado al backend.
- **Actividades:** Aplicar paleta azul/amarillo sobre fondo negro/gris, modelar casa 3D y zonas automáticas, animar camión/persona simulada con agrupación, controlar eliminación de agregados, renderizar KPI/líneas (60 min)/barras en Highcharts y crear vista admin.
- **Entregable:** Aplicación web funcional integrada de extremo a extremo.

### Fase 4 — Validación y entrega

- **Objetivo:** Verificar pruebas, requisitos y restricciones, desplegar en Vercel, Render y Supabase, y completar documentación.
- **Actividades:** Ejecutar `CP-01` a `CP-03` y verificar `CA-01` a `CA-05`, desplegar servicios y frontend, y actualizar `README.md` y evidencias.
- **Entregable:** Sistema desplegado, probado con evidencia y documentado.

## 11. Estrategia de pruebas

- **Unitarias:** Normalización de datos con `pandas`/`numpy`, regla de `0 kW`/`0 kWh`/`0 kW` térmicos en `Apagado/Desconectado`, cálculo de consumo según estado (`potencia_activa_kw` vs. `consumo_standby_kw`) y hashing/verificación de roles.
- **Integración:** Comunicación Express ↔ FastAPI (`/predict` y `/retrain`), consultas a PostgreSQL (Supabase) y sincronización entre escena 3D y dashboard Highcharts.
- **Funcionales:** Escenarios `CP-01` (camión agrupado y zona automática), `CP-02` (eliminación solo de dispositivos agregados) y `CP-03` (bloqueo de CRUD sin rol `admin`).
- **Errores:** Peticiones sin token o sin rol `admin` (401/403), datos inválidos o sin respaldo documental y fallos de red o del servicio ML.

| Requisito | Prueba | Evidencia |
|---|---|---|
| RF-01 | Cambio entre `Prendido`, `Apagado/Conectado` y `Apagado/Desconectado` y actualización de `kWh` y carga térmica (`CA-02`) | Capturas y respuesta verificada en 3D y dashboard |
| RF-02 | Agrupación en un mismo camión al agregar antes de su llegada y ubicación automática en zona (`CP-01`, `CA-01`) | Registro de ejecución y captura de animación |
| RF-03 | Intento de quitar dispositivos base vs. eliminación de agregados (`CP-02`, `CA-03`) | Registro de prueba verificando ausencia de borrar en base |
| RF-04 | Intento de CRUD sin rol `admin` vs. CRUD con `admin` y reentrenamiento KNN (`CP-03`, `CA-05`) | Captura Swagger/API y log de reentrenamiento |

## 12. Seguridad y errores

- **Riesgos:** Exposición de credenciales/secretos, acceso no autorizado al CRUD, mezcla de `kW` y `kWh` o presentación de estimaciones como mediciones reales.
- **Validaciones:** Contraseñas con `bcrypt`, tokens JWT, chequeo de rol `admin` en backend, validación de campos/unidades en API y variables de entorno fuera del código.
- **Respuesta ante fallos:** Mensajes claros y estilizados acorde a la paleta de `CONSTITUTION.md` sin tumbar la app, códigos 401/403 en accesos restringidos y registro del error.

## 13. Riesgos técnicos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Falta de fichas técnicas oficiales para algún electrodoméstico | Alto | Usar únicamente dispositivos con ficha técnica o guía verificable y registrar `fuente_documental` |
| Complejidad de animaciones 3D (camión, persona simulada y zonas) en React Three Fiber | Medio | Diseñar trayectorias y estados de entrega modulares con pruebas tempranas en escena |
| Latencia en respuestas de predicción o reentrenamiento en Render | Medio | Mantener el modelo KNN cargado en memoria en FastAPI y validar tiempos bajo 2 s en local |

## 14. Control de versiones

- **Repositorio:** Repositorio GitHub del proyecto (URL pendiente de registrar en `CONSTITUTION.md`).
- **Rama principal:** `develop` como rama de integración principal.
- **Estrategia de integración:** GitHub Flow adaptado al equipo mediante ramas `feature/<nombre-de-la-funcionalidad>` integradas a `develop` tras revisión.
- **Reglas para commits y revisiones:** Commits descriptivos por módulo (`feat(...)`, `fix(...)`, `docs(...)`), prohibición de subir secretos y revisión de los responsables antes de integrar cambios relevantes.

## 15. Criterios para iniciar la implementación

- [ ] Constitución aprobada.
- [ ] Especificación revisada.
- [ ] Preguntas críticas de clarificación resueltas.
- [ ] Arquitectura y dependencias aprobadas.
- [ ] Responsabilidades de módulos definidas.
- [ ] Estrategia de pruebas definida.

## 16. Decisiones técnicas

| Fecha | Decisión | Justificación | Responsable |
|---|---|---|---|
| 2026-11-30 | Usar React Three Fiber como librería 3D | Permite escena compuesta, estados por dispositivo, carga térmica y animación de camión/persona simulada | Equipo |
| 2026-11-30 | Exponer ML en Python mediante API HTTP interna con FastAPI | Separa Express y Python y evita recargar el modelo KNN en cada consulta | Equipo |
| 2026-11-30 | Desplegar en Vercel (Frontend), Render (Backend y ML) y Supabase (PostgreSQL) | Stack de alojamiento definido para frontend, servicios y base de datos relacional | Equipo |

## 17. Resultado esperado

Al finalizar la implementación, el aplicativo web **Energy-Prediccion** estará desplegado en Vercel y Render conectado a Supabase, con escena 3D en React Three Fiber, entrega agrupada en camión con asignación automática de zona, control de estados (`Prendido`, `Apagado/Conectado`, `Apagado/Desconectado`), protección de dispositivos por defecto, CRUD administrativo con `bcrypt`/JWT y reentrenamiento KNN, y dashboard en Highcharts mostrando estimaciones de `kWh` y carga térmica (`kW`) claramente identificadas como estimaciones.