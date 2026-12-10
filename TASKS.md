# TASKS.md — Energy-Prediccion

> **Etapa SDD:** planificación de tareas e implementación  
> **Propósito:** dividir el plan en tareas pequeñas, ordenadas y verificables.

| Campo | Valor |
|---|---|
| Proyecto | Energy.Prediccion |
| Versión | 1.0 |
| Responsable | Juan José Giraldo, Juan Andrés Isaza |
| Fecha | 2026-11-30 |

## 1. Objetivo

Organizar la construcción de **Energy-Prediccion** en tareas pequeñas, ordenadas y verificables siguiendo `CONSTITUTION.md`, `PROJECT_SPEC.md` y `PLAN.md`, trabajando una tarea a la vez y registrando evidencia antes de darla por completada.

## 2. Reglas de ejecución

1. Leer `CONSTITUTION.md`, `PROJECT_SPEC.md` y `PLAN.md`.
2. Seguir el orden y las dependencias entre tareas.
3. Implementar una tarea verificable a la vez.
4. No agregar funcionalidades no especificadas.
5. Ejecutar y registrar las pruebas disponibles.
6. Marcar una tarea completa solo con evidencia.

## 3. Estados

- **Pendiente:** aún no iniciada.
- **En progreso:** en desarrollo.
- **Bloqueada:** no puede continuar.
- **En revisión:** requiere validación.
- **Completada:** cumple el criterio y tiene evidencia.

## 4. Fase 1 — Preparación

### T01 — Estructura de carpetas y configuración base

- **Objetivo:** crear la estructura inicial de carpetas, plantillas de variables de entorno y flujo de ramas en Git.
- **Requisitos relacionados:** RNF-02, RNF-04
- **Archivos afectados:** `Backend/`, `ml_service/`, `Frontend/`, `.env.example` por módulo, `.gitignore`
- **Dependencias:** Ninguna
- **Responsable:** Juan Andrés Isaza
- **Estado:** Completada

**Actividades:**

- [x] Crear carpetas `Backend/src/{api,auth,dispositivos}`, `ml_service/src/{datos,modelo_knn,api}` y `Frontend/src/{escena_3d,dashboard,dispositivos,admin}`.
- [x] Crear archivos `.env.example` sin secretos reales y verificar `.gitignore`.
- [x] Preparar rama `develop` y convención de ramas `feature/...`.

**Criterio de finalización:** Estructura de carpetas y archivos `.env.example` creados y verificados en el repositorio.

**Evidencia:** Se verificaron las carpetas requeridas, las plantillas `Backend/.env.example`, `ml_service/.env.example` y `Frontend/.env.example`, y `.gitignore` excluye `.env` mientras permite versionar `.env.example`. La rama actual es `develop`, existe `feature/spec` y README documenta la convención `feature/<nombre>`.

### T02 — Dataset respaldado y base de datos en Supabase

- **Objetivo:** reunir datos de fichas técnicas/guías oficiales y crear el esquema en PostgreSQL (Supabase).
- **Requisitos relacionados:** RF-04, RNF-02, RNF-05
- **Archivos afectados:** Scripts SQL y archivos de respaldo/semilla en `ml_service/src/datos/`
- **Dependencias:** T01
- **Responsable:** Juan Andrés Isaza
- **Estado:** Completada

- [x] Registrar los campos técnicos desde fuentes públicas o documentarlos claramente como estimaciones cuando falte un dato específico del modelo.
- [x] Crear tablas `usuarios` y `electrodomesticos` en PostgreSQL (Supabase) y cargar datos iniciales.

**Criterio de finalización:** Tablas creadas en Supabase y registros iniciales con fuente documental cargados sin errores.

**Evidencia:** Tablas creadas y verificadas mediante `npm --prefix Backend run preparar-base`: `Tablas listas (usuarios, electrodomesticos)`. En Supabase se confirmó `carga_termica_kw.is_nullable = NO`, cero valores nulos en standby y carga térmica, y 8 registros cargados. `consumo_standby_kw` usa precisión de 6 decimales para conservar las referencias pequeñas. Los valores no medidos se identifican explícitamente como estimaciones en su fuente documental. Las fuentes incluyen IEA 4E, OSTI/DOE/LBNL, Voltaris y ASHRAE Fundamentals Handbook 2001, capítulo 29. Standby de la semilla: lámpara 0.001425 kW (IEA); TV 0.000950, computador 0.002700, microondas 0.001500, lavadora 0.002350 y consola 0.001700 kW (referencias indicadas para el proyecto; se distingue que no corresponden todas a los promedios históricos del informe LBNL-45967); nevera y ventilador 0.000000 kW como supuestos sin medición. La fuente específica de las medianas de lavadora y consola aún no fue incluida. Las cargas térmicas del computador y microondas son 0.055 kW y 1.000 kW según ASHRAE; los otros seis usan estimación 1:1 de potencia activa. Pasan 14 pruebas ML y 6 pruebas backend.

## 5. Fase 2 — Desarrollo del núcleo

### T03 — Servicio KNN en Python con FastAPI

- **Objetivo:** procesar/normalizar el dataset con `pandas` y `numpy`, entrenar/consultar KNN (`Scikit-learn`) y exponer `/predict` y `/retrain` en FastAPI.
- **Módulo:** Módulo 3 — Dataset y Modelo Predictivo KNN (Python + FastAPI)
- **Requisito:** RF-01, RF-02, RF-03, RF-04
- **Dependencias:** T02
- **Estado:** Pendiente

- [ ] Crear archivos de conexión SQLAlchemy/`psycopg2-binary`, procesamiento con `pandas`/`numpy` y modelo KNN (`Scikit-learn`).
- [ ] Aplicar reglas de `RN-01` (`Prendido`, `Apagado/Conectado` con `consumo_standby_kw`, y `Apagado/Desconectado` en `0`).
- [ ] Exponer endpoints internos `/predict` y `/retrain` en FastAPI.
- [ ] Ejecutar pruebas de predicción y reentrenamiento.

**Criterio de finalización:** Endpoints `/predict` y `/retrain` responden correctamente y reflejan cambios de datos.

**Evidencia:** Registro de pruebas del servicio FastAPI/KNN.

### T04 — Backend Express, Swagger, Auth y CRUD admin

- **Objetivo:** implementar la API en Node.js/Express con Swagger, autenticación (`bcrypt` + JWT), control de rol `admin` y coordinación con FastAPI.
- **Módulo:** Módulo 2 — API, Seguridad y Persistencia (Backend Express + PostgreSQL)
- **Requisito:** RF-04, RNF-02, RNF-04
- **Dependencias:** T02, T03
- **Estado:** Pendiente

- [ ] Configurar Express, conexión PostgreSQL y documentación Swagger/OpenAPI.
- [ ] Implementar login con `bcrypt` + JWT y middleware de verificación de rol `admin`.
- [ ] Implementar rutas de catálogo/predicción y CRUD administrativo que dispare `/retrain` en FastAPI.
- [ ] Probar endpoints en Swagger incluyendo rechazo a usuarios sin rol `admin`.

**Criterio de finalización:** Endpoints documentados en Swagger, CRUD protegido por rol `admin` y comunicación con FastAPI verificada.

**Evidencia:** Capturas/pruebas en Swagger y logs de API.

## 6. Fase 3 — Interfaz e integración

### T05 — Escena 3D, estados, eliminación y entrega en camión

- **Objetivo:** construir la escena 3D con React Three Fiber, tema MUI, control de estados, protección de dispositivos por defecto y animación de entrega.
- **Módulo:** Módulo 1 — Escena 3D, Entrega y Dashboard (Frontend)
- **Requisito:** RF-01, RF-02, RF-03, RF-05, RNF-03
- **Dependencias:** T01, T04
- **Estado:** Pendiente

- [ ] Configurar tema MUI con la paleta azul/amarillo y permitir alternar entre superficies claras y oscuras de `CONSTITUTION.md`, conservando la preferencia en el navegador.
- [ ] Crear escena 3D con React Three Fiber, zonas automáticas y dispositivos por defecto en sus estados iniciales.
- [ ] Implementar cambio de estado, ocultar/impedir eliminar dispositivos por defecto y eliminar solo agregados.
- [ ] Implementar camión, descarga en entrada, persona simulada ubicando en zona automática y agrupación en el mismo camión si llega otro pedido antes de que llegue.

**Criterio de finalización:** Flujos de estados, eliminación de agregados y entrega agrupada/automática funcionan en la vista 3D.

**Evidencia:** Captura/demostración de escena 3D y flujos de entrega/eliminación.

### T06 — Dashboard Highcharts, vista admin e integración completa

- **Objetivo:** integrar Highcharts (KPI en `kWh`, gráfica de líneas progresiva hasta 60 min y barras), vista admin y conexión completa con el backend.
- **Módulo:** Módulo 1 y Módulo 2
- **Requisito:** RF-01, RF-04, RF-05, RNF-01, RNF-03
- **Dependencias:** T04, T05
- **Estado:** Pendiente

- [ ] Integrar KPI total en `kWh`, gráfica de barras y gráfica de líneas progresiva hasta 60 min (eje Y en `kWh` acumulados) con Highcharts y aviso de estimaciones.
- [ ] Conectar proyecciones (minutos hasta 60, días, semanas, meses) y vista/panel administrativo protegido.
- [ ] Verificar integración completa entre Frontend, Backend Express, FastAPI y PostgreSQL.

**Criterio de finalización:** Dashboard y flujos integrados actualizan `kWh` y carga térmica (`kW`) sin bloquear la interfaz.

**Evidencia:** Capturas del dashboard y pruebas de integración.

## 7. Fase 4 — Pruebas

### T07 — Ejecutar pruebas y verificar criterios de aceptación

- **Objetivo:** validar los criterios de aceptación y casos de prueba definidos.
- **Estado:** En revisión

- [x] Ejecutar `CP-01` (camión agrupado y zona automática).
- [x] Ejecutar `CP-02` (eliminación solo de dispositivos agregados).
- [x] Ejecutar `CP-03` (bloqueo de CRUD sin rol `admin`).
- [x] Verificar `CA-01` a `CA-04` y reglas de manejo de errores.
- [ ] Verificar `CA-05` con Backend, FastAPI y Supabase conectados localmente.
- [ ] Verificar `CA-06` en los modos claro y oscuro, incluyendo persistencia y escena 3D/gráficas.
- [x] Registrar resultados; no se reprodujeron defectos de interfaz en los flujos probados.

**Criterio de finalización:** `CP-01`–`CP-04` y `CA-01`–`CA-06` ejecutados y documentados con evidencia.

**Evidencia:** CP-01 se probó en el Frontend local con respuestas de API simuladas: se pidieron dos dispositivos antes de la llegada, el estado mostró 2 paquetes en el mismo camión y, al terminar, ambos aparecieron en sus zonas asignadas con sus estados iniciales y aportes estimados. CP-02: los dispositivos por defecto no mostraron botón para quitar; se quitaron los dos agregados y la proyección bajó de 0.2225 kWh a 0.1525 kWh y luego a 0.151 kWh. CP-03: `npm --prefix Backend test` pasó 6/6; incluye 401 sin token y 403 con rol usuario. CA-01 a CA-04 y el manejo de error se comprobaron en el Frontend local con API simulada: el estado desconectado mostró 0 kW, conectado aplicó standby, el dashboard llegó a 60 minutos y un 503 mostró una alerta sin bloquear la interfaz. Las 14 pruebas ML pasan y `npm --prefix Frontend run build` finaliza correctamente. CA-05 queda pendiente de prueba integrada real: el `.env` local del Backend no tiene configuradas las credenciales de administrador ni `ML_TOKEN_INTERNO`, por lo que no se pudo comprobar el flujo autenticado de CRUD y reentrenamiento contra Supabase/FastAPI. Las pruebas de interfaz fueron locales y simuladas; no sustituyen esa integración.

## 8. Fase 5 — Documentación y entrega

### T08 — Despliegue y documentación

- **Objetivo:** desplegar en Vercel, Render y Supabase y completar la documentación del proyecto.
- **Estado:** Pendiente

- [ ] Desplegar `ml_service` y `Backend` en Render y `Frontend` en Vercel conectados a Supabase.
- [ ] Completar `README.md` con arquitectura, variables de entorno, instalación y fuentes documentales.
- [ ] Registrar limitaciones y errores conocidos.

**Criterio de finalización:** Entornos desplegados operativos y `README.md` completo.

**Evidencia:** URLs/entornos verificados y `README.md` actualizado.

### T09 — Entrega final

- **Objetivo:** cerrar la etapa con revisión integral de requisitos, restricciones y evidencias.
- **Estado:** Pendiente

- [ ] Revisar todos los criterios de aceptación y restricciones no negociables.
- [ ] Verificar orden del repositorio y ramas en Git.
- [ ] Preparar demostración y consolidar evidencias.

**Criterio de finalización:** Checklist final completo y entrega lista.

**Evidencia:** Resumen de cierre y evidencias consolidadas.

## 9. Registro de errores

| ID | Error | Tarea relacionada | Estado |
|---|---|---|---|
| BUG-01 | Sin errores registrados aún | — | Pendiente |

## 10. Resumen de avance

| Tarea | Responsable | Estado | Evidencia |
|---|---|---|---|
| T01 | Juan Andrés Isaza | Completada | Estructura, tres plantillas `.env.example`, `.gitignore` y ramas verificadas |
| T02 | Juan Andrés Isaza | Completada | Columna térmica NOT NULL, 8 registros y cero nulos verificados en Supabase; 14 pruebas ML y 6 backend pasan |
| T03 | Juan Andrés Isaza | Pendiente | — |
| T04 | Juan Andrés Isaza | Pendiente | — |
| T05 | Juan Andrés Isaza | Pendiente | — |
| T06 | Juan José Giraldo | Pendiente | — |
| T07 | Juan José Giraldo | En revisión | CP-01–CP-03 y CA-01–CA-04 comprobados; CA-05 requiere configuración Backend–ML local |
| T08 | Juan José Giraldo | Pendiente | — |
| T09 | Juan José Giraldo | Pendiente | — |

## 11. Checklist final

- [ ] Tareas obligatorias terminadas y comprobadas.
- [ ] Requisitos implementados.
- [ ] Restricciones respetadas.
- [ ] Pruebas documentadas.
- [ ] Errores críticos resueltos.
- [ ] Código y documentación entregados.

## 12. Cierre

- **Estado del proyecto:** Pendiente
- **Tareas completadas:** 0 de 9
- **Pruebas ejecutadas:** 0
- **Errores pendientes:** 0
- **Observaciones:** Planificación inicial lista para iniciar con T01 una vez aprobado el cierre documental.