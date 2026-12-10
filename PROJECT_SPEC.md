# PROJECT_SPEC.md — Energy-Prediccion

> **Etapa SDD:** 2. Especificación  
> **Propósito:** definir qué construir, para quién, con qué requisitos y cómo comprobarlo.

| Campo | Valor |
|---|---|
| Proyecto | Energy-Prediccion |
| Versión | 1.0 |
| Responsable | Juan José Giraldo, Juan Andrés Isaza |
| Fecha | 2026/11/28 |
| Estado | Borrador |

## 1. Descripción general

Aplicativo web de predicción aproximada de consumo energético para una casa, donde el usuario interactúa con un modelo 3D de la vivienda y los electrodomésticos para estimar el consumo energético (`kWh`) y la carga térmica (`kW`) en distintos periodos (minutos hasta 60 min en gráfica progresiva, y proyecciones en días, semanas o meses). El modelo predictivo se construye con Python, `pandas`, `numpy` y `Scikit-learn` usando obligatoriamente el algoritmo KNN, expuesto mediante API HTTP interna con FastAPI, apoyado en un dashboard con Highcharts, interfaz con React y MUI, visualización 3D con React Three Fiber, backend en Node.js/Express con Swagger, base de datos en PostgreSQL (Supabase) y despliegue en Vercel y Render.

## 2. Objetivos

### Objetivo general

Estimar el consumo energético y la carga térmica de los electrodomésticos en una casa mediante un modelo 3D interactivo y un modelo KNN, visualizando los resultados en un dashboard claro para promover el uso responsable de la energía.

### Objetivos específicos

1. Predecir el consumo energético (`kWh`) de cada electrodoméstico según su estado y tiempo de uso.
2. Estimar y mostrar la carga térmica (`kW`) asociada a cada electrodoméstico según su funcionamiento.
3. Calcular y mostrar el consumo energético total acumulado (`kWh`) de los dispositivos seleccionados en el dashboard.

## 3. Usuarios y necesidades

- **Usuarios:** Personas naturales que consultan y simulan el consumo de su hogar, y usuarios administradores con permisos para gestionar el catálogo de electrodomésticos.
- **Problema:** Cuesta visualizar cuánta energía consumen y cuánto calor generan los electrodomésticos cuando están prendidos, apagados pero conectados o desconectados.
- **Beneficio esperado:** Concientizar sobre el uso adecuado de los electrodomésticos y mostrar el impacto de apagarlos o desconectarlos cuando no se usan (dejando claro que son estimaciones y no mediciones reales).

## 4. Alcance

### Incluye

- Modelo 3D en React Three Fiber de la casa con electrodomésticos por defecto (unos en `Prendido`, otros en `Apagado/Conectado` y otros en `Apagado/Desconectado`) y posibilidad de agregar o quitar dispositivos según las reglas del proyecto.
- Animación de entrega con camión y persona simulada al agregar dispositivos, asignando la zona de la casa automáticamente y agrupando entregas en el mismo camión si llega otro pedido antes de que el camión termine su recorrido.
- Dashboard con Highcharts (KPI de consumo total en kWh, gráfica de líneas progresiva hasta 60 minutos y gráfica de barras comparativa) y proyección a días, semanas o meses.
- CRUD administrativo protegido por rol, autenticación con JWT y contraseñas con `bcrypt`, respaldado en PostgreSQL (Supabase), documentado con Swagger y desplegado en Vercel y Render.

### No incluye

- Medición eléctrica en tiempo real con medidores físicos o enchufes inteligentes.
- Cobro, facturación o cálculo de tarifas comerciales del recibo de luz.
- Modelado arquitectónico libre hecho por el usuario ni simulación climática exterior compleja.
- Uso de librerías 3D distintas a React Three Fiber o algoritmos predictivos distintos a KNN.

## 5. Requisitos funcionales

### RF-01 — Visualización inicial y control de estados

- **Descripción:** Al abrir el aplicativo se muestra la casa en 3D con los electrodomésticos por defecto (unos en `Prendido`, otros en `Apagado/Conectado` y otros en `Apagado/Desconectado`), junto con su consumo energético y su carga térmica. Al cambiar un dispositivo de `Prendido` a `Apagado/Conectado`, deja de sumar `potencia_activa_kw` y pasa a usar únicamente `consumo_standby_kw`; si pasa a `Apagado/Desconectado`, deja de aportar potencia y carga térmica (`0`).
- **Entrada:** El usuario ve el modelo 3D y cambia el estado de un dispositivo entre `Prendido`, `Apagado/Conectado` y `Apagado/Desconectado`, o cambia el periodo de consulta.
- **Salida:** El sistema actualiza el estado del dispositivo, reemplaza o anula el aporte de potencia según el estado, recalcula su consumo (`kWh`) y carga térmica (`kW`) con el modelo KNN y refresca el modelo 3D y el dashboard.

### RF-02 — Agregar nuevos dispositivos con camión y zona automática

- **Descripción:** Cuando el usuario selecciona uno o varios dispositivos nuevos y da clic en implementar, aparece un camión que deja el o los paquetes en la entrada de la casa. La persona simulada recoge el paquete, lo abre y coloca el dispositivo en la zona que le corresponde automáticamente dentro de la casa. Al colocarlo, inicia en `Prendido` o `Apagado/Conectado` y empieza a estimar su consumo y carga térmica. Si el usuario agrega más dispositivos mientras el camión aún no ha llegado, esos nuevos dispositivos también llegan en el mismo camión.
- **Entrada:** Selección de uno o más dispositivos nuevos y acción de implementar.
- **Salida:** Entrega en el mismo camión (incluyendo los que se sumen antes de que llegue el camión), ubicación automática en su zona dentro de la casa, inicio en `Prendido` o `Apagado/Conectado` y actualización de las estimaciones.

### RF-03 — Eliminar dispositivos agregados

- **Descripción:** Permite quitar del modelo 3D únicamente los dispositivos que agregó el usuario, descontando su consumo energético y su carga térmica del cálculo total. Los dispositivos que vienen por defecto no muestran botón de eliminar.
- **Entrada:** El usuario pulsa eliminar en un dispositivo agregado.
- **Salida:** Se quita el dispositivo de la casa y se actualizan los valores de consumo y carga térmica.

### RF-04 — Administración de catálogo (CRUD con roles)

- **Descripción:** Los usuarios con rol de administrador pueden crear, consultar, editar y eliminar registros del catálogo de electrodomésticos, disparando mediante petición HTTP interna hacia FastAPI el reentrenamiento del modelo KNN. Los usuarios normales no pueden hacer cambios administrativos.
- **Entrada:** Petición autenticada con JWT de un usuario con rol administrador y datos validados del electrodoméstico.
- **Salida:** Registro guardado/actualizado/eliminado en PostgreSQL y modelo KNN actualizado con los datos vigentes.

### RF-05 — Alternar tema visual

- **Descripción:** La aplicación permite alternar entre modo claro y oscuro sin modificar la paleta azul/amarillo definida en `CONSTITUTION.md`. El modo claro es el predeterminado y la selección se conserva en el navegador.
- **Entrada:** El usuario activa el control para cambiar el tema.
- **Salida:** La interfaz MUI, las gráficas Highcharts y la escena 3D reflejan el modo seleccionado; la preferencia se mantiene al recargar la aplicación.

## 6. Requisitos no funcionales

- **RNF-01 (Rendimiento):** Las consultas de predicción y actualización de datos deben responder en menos de 2 segundos en pruebas locales sin trabar la escena 3D en React Three Fiber ni las gráficas de Highcharts.
- **RNF-02 (Seguridad):** Contraseñas hasheadas con `bcrypt`, autenticación mediante JWT, validación de roles en el backend para operaciones administrativas, validación de entradas en la API y secretos/credenciales fuera del código en variables de entorno.
- **RNF-03 (Usabilidad):** Interfaz con React y MUI siguiendo la paleta azul/amarillo sobre superficies claras u oscuras definidas en `CONSTITUTION.md`, distinguiendo claramente los estados y sin mostrar botón de eliminar en los dispositivos base.
- **RNF-04 (Mantenibilidad):** Código organizado por módulos y capas separadas (frontend, API/backend Express y servicio FastAPI/KNN en Python), documentado y con endpoints expuestos en Swagger.
- **RNF-05 (Compatibilidad):** Funcionamiento en navegadores web modernos de escritorio (Chrome, Edge y Firefox) y despliegue operativo en Vercel (frontend), Render (backend Express y servicio FastAPI) y Supabase (PostgreSQL).

## 7. Tecnologías

| Tecnología | Función | Obligatoria |
|---|---|---|
| React + MUI | Interfaz web y componentes visuales | Sí |
| Highcharts | KPI de consumo total, gráfica de líneas (hasta 60 min) y gráfica de barras | Sí |
| React Three Fiber | Modelo 3D interactivo de la casa, zonas automáticas y animación de entrega | Sí |
| JavaScript (Node.js / Express) | Backend principal, API REST y gestión de autenticación/roles | Sí |
| Python + FastAPI | API interna de ML, procesamiento de datos y modelo KNN | Sí |
| pandas y numpy | Limpieza, normalización y manejo numérico del dataset | Sí |
| Scikit-learn | Implementación del algoritmo KNN | Sí |
| PostgreSQL (Supabase) | Base de datos relacional (vía SQLAlchemy / `psycopg2-binary` en Python y `pg` en Express) | Sí |
| Swagger / OpenAPI | Documentación y prueba de endpoints de la API | Sí |
| bcrypt y JWT | Hash de contraseñas y autenticación/roles | Sí |
| Vercel y Render | Despliegue del aplicativo web y servicios backend/ML | Sí |

## 8. Arquitectura propuesta

- **Estilo arquitectónico:** Modular por funcionalidades (*feature-based*) con separación en tres capas: Frontend (React), API Gateway/Negocio (Node.js/Express) y Servicio de ML (Python/FastAPI).
- **Motivo:** Facilita que el equipo entienda dónde vive cada parte (3D, dashboard, API/auth, dataset y KNN) y respeta la regla de no mezclar ML, base de datos y vista en una sola capa.
- **Componentes principales:** Frontend 3D + Dashboard (React, MUI, Highcharts, React Three Fiber), API y autenticación (Node/Express + Swagger), Servicio interno de datos y predicción (Python, FastAPI, `pandas`, `numpy`, `Scikit-learn`) y Base de datos (PostgreSQL en Supabase).

> La arquitectura técnica detallada se desarrolla en `PLAN.md`.

## 9. Estructura inicial de carpetas

```text
Energy-Prediccion/
├── CONSTITUTION.md
├── PROJECT_SPEC.md
├── PLAN.md
├── TASKS.md
├── README.md
├── Backend/
│    └── src/
│        ├── api/
│        ├── auth/
│        └── dispositivos/
├── ml_service/
│    └── src/
│        ├── datos/
│        ├── modelo_knn/
│        └── api/
└── Frontend/
    └── src/
        ├── escena_3d/
        ├── dashboard/
        ├── dispositivos/
        └── admin/
```

## 10. Módulos

### Módulo 1 — Escena 3D, Entrega y Dashboard (Frontend)

- **Responsabilidad:** Mostrar el modelo 3D de la casa con React Three Fiber, animar la llegada del camión y la persona simulada con asignación automática de zona y agrupación en el mismo camión, controlar estados y renderizar el dashboard en Highcharts con la paleta de CONSTITUTION.md.
- **Funciones:** Cambiar estado de dispositivos, agregar/quitar dispositivos, manejar cola del camión antes de su llegada, ubicar en zona automáticamente y mostrar KPI, gráfica de líneas (hasta 60 min) y gráfica de barras.
- **Requisitos relacionados:** RF-01, RF-02, RF-03

### Módulo 2 — API, Seguridad y Persistencia (Backend + PostgreSQL)

- **Responsabilidad:** Exponer endpoints documentados en Swagger, autenticar usuarios con JWT, proteger el CRUD de electrodomésticos con roles y bcrypt, persistir datos en PostgreSQL (Supabase) y comunicarse por HTTP interno con FastAPI.
- **Funciones:** Login/autorización, CRUD administrativo de electrodomésticos, consulta de catálogo y orquestación con el servicio de predicción KNN.
- **Requisitos relacionados:** RF-01, RF-02, RF-03, RF-04

### Módulo 3 - Dataset y Modelo Predictivo KNN (Python + FastAPI)
- **Responsabilidad:** Preparar, normalizar y mantener el dataset de electrodomésticos con respaldo documental, entrenar/actualizar el modelo KNN y calcular estimaciones de consumo (kWh) y carga térmica (kW).
- **Funciones:** Cargar y normalizar datos con pandas y numpy, entrenar y consultar KNN en Scikit-learn, exponer rutas internas /predict y /retrain en FastAPI y reentrenar cuando un administrador cambie el catálogo.
- **Requisitos relacionados:** RF-01, RF-02, RF-03, RF-04

## 11. Entidades y datos principales

| Entidad o dato | Atributo | Tipo | Propósito |
|---|---|---|---|
| Dispositivo | id | Texto / Número | Identificador único del dispositivo en la casa |
| Dispositivo | nombre | Texto | Nombre comercial o tipo de electrodoméstico |
| Dispositivo | zona_casa | Texto | Zona de la casa asignada automáticamente (ej. sala, cocina, habitación) |
| Dispositivo | es_por_defecto | Booleano | Indica si el dispositivo viene cargado por defecto (no eliminable) o fue agregado |
| Dispositivo | estado | Texto | Estado actual: `Prendido`, `Apagado/Conectado` o `Apagado/Desconectado` |
| Dispositivo | potencia_activa_kw | Decimal | Potencia eléctrica nominal en kW tomada de la ficha técnica oficial |
| Dispositivo | consumo_standby_kw | Decimal | Consumo eléctrico en kW en modo espera (`Apagado/Conectado`) según ficha técnica o manual |
| Dispositivo | horas_uso_diario | Decimal | Tiempo de uso diario estimado en horas según guías o estudios energéticos |
| Dispositivo | carga_termica_kw | Decimal | Carga térmica estimada en kW térmicos por el dispositivo según su estado y consumo |
| Dispositivo | fuente_documental | Texto | Referencia o enlace de la ficha técnica o estudio de donde se obtuvo el dato |
| Prediccion | horizonte_dias | Entero | Periodo de proyección del consumo: minutos (hasta 60), días, semanas o meses |
| Prediccion | energia_consumida_kwh | Decimal | Energía estimada consumida en kWh para el periodo seleccionado |
| Prediccion | carga_termica_total_kw | Decimal | Carga térmica estimada en kW para el dispositivo o total de la casa |
| Usuario | id | Entero / UUID | Identificador único del usuario |
| Usuario | correo | Texto | Correo electrónico de acceso al sistema |
| Usuario | password_hash | Texto | Contraseña encriptada con `bcrypt` |
| Usuario | rol | Texto | Rol de acceso (`admin` o `usuario`) |



## 12. Gestión de estado

- **Estados que cambian:** Dispositivos activos en la casa, estado de cada uno (Prendido, Apagado/Conectado, Apagado/Desconectado), zona asignada automáticamente, cola/estado del camión y persona simulada, periodo seleccionado (hasta 60 min o días/semanas/meses), modo visual (claro/oscuro), sesión/rol de usuario y resultados de predicción.
- **Cómo se administrarán:** Estado en el frontend con React sincronizado con la escena 3D en React Three Fiber y el dashboard de Highcharts, consultando la API Express y el servicio KNN en Python/FastAPI cuando cambien dispositivos, estados o periodos.
- **Si no aplica:** N/A 

## 13. Interfaz de usuario

- **Tipo:** web
- **Pantalla :** Modelo 3D de la casa en React Three Fiber con controles de dispositivos y, más abajo o integrado, el dashboard en Highcharts (KPI de consumo total en kWh, gráfica de líneas progresiva hasta 60 minutos y gráfica de barras) usando la paleta azul/amarillo sobre superficies claras u oscuras de `CONSTITUTION.md`; incluye un control para alternar el modo.
- **Accesibilidad básica:** Etiquetas claras en botones y selectores de estado, buen contraste visual, diferencia clara entre dispositivos base (sin botón de eliminar) y agregados, y aclaración visible de que los valores son estimaciones del modelo KNN.

## 14. Navegación y flujo

1. Ver la casa en 3D con los dispositivos por defecto en sus estados iniciales (Prendido, Apagado/Conectado, Apagado/Desconectado) en modo claro de forma predeterminada.
2. Cambiar estados, agregar dispositivos (camión llega, deja paquete, persona simulada lo pone en su zona automática; si llegan más antes de que el camión llegue, van en el mismo camión) o eliminar dispositivos agregados.
3. Seleccionar el periodo de predicción para calcular consumo (kWh) y carga térmica con KNN.
4. Revisar el KPI total en kWh, la gráfica de líneas (hasta 60 min) y la gráfica de barras en Highcharts.
5. Alternar entre los modos claro y oscuro; la aplicación conserva la preferencia en el navegador.

## 15. Persistencia de datos

- **Datos que deben guardarse:** Catálogo de electrodomésticos, dataset y respaldo documental, usuarios/roles y simulación activa del usuario.
- **Ubicación:** PostgreSQL (alojado en Supabase) y estado de sesión en la aplicación.
- **Duración:** Permanente en PostgreSQL para catálogo, dataset y usuarios; activa durante la sesión de simulación del usuario.
- **Protección:** Contraseñas con bcrypt, tokens JWT, validación de roles en backend para CRUD y credenciales en variables de entorno.

## 16. Reglas de negocio

- **RN-01:** (Estados del dispositivo):
    - `Prendido`: usa `potencia_activa_kw`, genera consumo energético activo y emite carga térmica (`carga_termica_kw`).
    - `Apagado/Conectado`: deja de sumar `potencia_activa_kw` y pasa a regir únicamente `consumo_standby_kw` propio de cada dispositivo (consumo fantasma), generando carga térmica mínima o nula proporcional a ese valor en espera.
    - `Apagado/Desconectado`: no suma `potencia_activa_kw` ni `consumo_standby_kw`; arroja `0 kW`, `0 kWh` y `0 kW` de carga térmica.

- **RN-02:** (Dispositivos por defecto vs. agregados): Los dispositivos por defecto no muestran botón de eliminar; solo se pueden cambiar de estado. Solo se pueden eliminar dispositivos agregados por el usuario.

- **RN-03:** (Entrega en camión y zona automática): Al agregar dispositivos, la zona de la casa se asigna automáticamente. Si el usuario agrega varios dispositivos, o agrega más mientras el camión aún no ha llegado, todos viajan y llegan en el mismo camión.

- **RN-04:** (Datos, unidades y KNN): Usar únicamente datos con respaldo documental (fichas técnicas/guías), separar kW y kWh (solo convertir cuando haya tiempo), normalizar valores antes de entrenar/consultar KNN y no presentar estimaciones como mediciones reales.

- **RN-05:** (Permisos administrativos): Solo el rol administrador puede crear, editar o eliminar registros del catálogo de electrodomésticos y activar el reentrenamiento de KNN mediante la API interna FastAPI.

## 17. Restricciones negativas

El sistema **NO** debe:

- Usar consumos inventados o sin respaldo documental ni presentar estimaciones como mediciones reales.
- Mezclar kW con kWh ni hacer conversiones sin los datos de tiempo necesarios.
- Permitir eliminar dispositivos por defecto ni dar acceso al CRUD administrativo a usuarios sin rol de administrador.
- Guardar contraseñas en texto plano ni cambiar el algoritmo predictivo de KNN o la librería 3D React Three Fiber sin aprobación del equipo.

## 18. Manejo de errores

| Situación | Comportamiento esperado |
|---|---|
| Error de red, validación o del servicio KNN | Mostrar mensaje claro y estilizado acorde a la paleta de la interfaz sin bloquear la aplicación |
| Usuario intenta quitar todos los dispositivos | Los dispositivos por defecto no muestran botón de eliminar; el sistema solo elimina los dispositivos agregados y descuenta su consumo |
| Usuario sin rol admin intenta modificar catálogo | El backend Express rechaza la petición con error de autorización (HTTP 401/403) y no altera PostgreSQL ni el modelo KNN |

## 19. Criterios de aceptación

- **CA-01:** Al ingresar nuevos dispositivos, llega un camión, deja el o los paquetes en la entrada, la persona simulada los lleva a la zona asignada automáticamente e inician en Prendido o Apagado/Conectado mostrando consumo (kWh) y carga térmica (kW). Si se agregan más antes de que el camión llegue, salen en el mismo camión.

- **CA-02:** Al cambiar entre `Prendido`, `Apagado/Conectado` y `Apagado/Desconectado`, se actualiza el consumo (`kWh`) y la carga térmica (`kW`): en `Apagado/Conectado` se deja de sumar `potencia_activa_kw` y aplica `consumo_standby_kw`, y en `Apagado/Desconectado` el aporte pasa a `0`.

- **CA-03:** Los dispositivos por defecto no muestran botón de eliminar; los agregados sí se pueden eliminar y se descuentan del cálculo total.

- **CA-04:** El dashboard con Highcharts muestra el KPI total en kWh, la gráfica de barras y la gráfica de líneas progresiva hasta 60 minutos con la paleta definida y el aviso de que son estimaciones.

- **CA-05:** El CRUD administrativo solo responde a usuarios autenticados con rol admin y dispara el reentrenamiento de KNN en FastAPI al guardar cambios.

- **CA-06:** El usuario puede alternar entre los modos claro y oscuro; la preferencia se conserva al recargar y el modo se aplica a MUI, Highcharts y la escena 3D.


## 20. Casos de prueba

| ID | Requisito | Escenario | Resultado esperado |
|---|---|---|---|
| CP-01 | RF-02 | El usuario agrega varios dispositivos y luego agrega otro antes de que el camión llegue | Todos llegan en el mismo camión, la persona simulada los ubica en su zona automática e inician en `Prendido` o `Apagado/Conectado` calculando consumo y carga térmica |
| CP-02 | RF-03 | El usuario intenta eliminar todos los dispositivos de la casa | Los dispositivos por defecto no muestran botón de eliminar; el sistema solo elimina los dispositivos agregados y descuenta su consumo |
| CP-03 | RF-04 | Un usuario sin rol administrador intenta crear, editar o eliminar un dispositivo del catálogo | El backend bloquea la solicitud por permisos/JWT y no modifica PostgreSQL ni reentrena el modelo KNN |
| CP-04 | RF-05 | El usuario cambia el tema, recarga la aplicación y revisa la escena y dashboard | El tema elegido permanece y MUI, Highcharts y la escena 3D muestran el mismo modo |

## 21. Instrucciones para la IA

1. Leer CONSTITUTION.md y este documento antes de actuar.
2. Respetar el alcance, la paleta visual y las tecnologías autorizadas (React Three Fiber y KNN).
3. No inventar funcionalidades, dependencias ni datos energéticos sin respaldo.
4. Consultar o preguntar ante contradicciones o decisiones abiertas.
5. Desarrollar tareas de TASKS.md una por una.
6. Explicar cambios y relacionarlos con requisitos.
7. Reportar pruebas ejecutadas y pendientes por separado, sin dar por bueno lo no probado.

## 22. Orden recomendado de implementación

1. Preparación y dataset: Reunir fichas técnicas oficiales, armar el dataset con respaldo documental (kW, consumo_standby_kw, horas de uso, carga_termica_kw) y configurar repositorios, variables de entorno y PostgreSQL en Supabase.
2. Backend y ML (KNN): Implementar API con Node/Express + Swagger, auth con bcrypt/JWT y servicio interno en Python con FastAPI (pandas, numpy, Scikit-learn) para entrenar y consultar KNN.
3. Frontend 3D y Dashboard: Construir la vista con React, MUI, React Three Fiber, animación del camión/zona automática y gráficas con Highcharts.
4. Pruebas y despliegue: Ejecutar y verificar CP-01 a CP-03 y CA-01 a CA-05, y desplegar en Vercel, Render y Supabase.
5. Documentación: Completar README.md, fuentes documentales y resultados reales de pruebas.

## 23. Resultado esperado

Al entrar al aplicativo web, el usuario ve la casa en 3D (React Three Fiber) con los dispositivos por defecto en distintos estados (Prendido, Apagado/Conectado y Apagado/Desconectado), puede agregar dispositivos (con camión que agrupa pedidos si aún no llega y ubicación automática por zona) o quitar solo los agregados, y ve las estimaciones de consumo (kWh) y carga térmica (kW) en el dashboard con Highcharts bajo la identidad visual de CONSTITUTION.md y las reglas de seguridad/datos definidas.

## 24. Definición de terminado

- [ ] Requisitos obligatorios implementados.
- [ ] Restricciones respetadas.
- [ ] Criterios de aceptación verificados.
- [ ] Casos de prueba documentados.
- [ ] Errores y limitaciones conocidos registrados.
- [ ] Código y documentación disponibles.

## 25. Registro de cambios

| Versión | Fecha | Modificación | Responsable |
|---|---|---|---|
| 1.0 | 28/11/2026 | Especificación inicial | Juan José Giraldo, Juan Andrés Isaza |
| 1.0 | 30/11/2026 | Cierre de decisiones técnicas (React Three Fiber, FastAPI interno, carga térmica, despliegue Vercel/Render/Supabase) y corrección de trazabilidad en tablas | Juan José Giraldo, Juan Andrés Isaza |
