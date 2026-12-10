# CONSTITUTION.md — Energy-Prediccion

> **Etapa SDD:** 1. Constitución  
> **Propósito:** definir las reglas, principios, restricciones y decisiones tecnológicas que deben respetar el equipo y los agentes de IA.

| Campo | Valor |
|---|---|
| Proyecto | Energy-Prediccion |
| Versión | 1.1 |
| Responsable | Juan José Giraldo, Juan Andrés Isaza |
| Fecha | 2026-12-02 |
| Estado | Borrador |

## 1. Propósito

Aplicativo web que estima de forma aproximada el consumo energético (`kWh`) y la carga térmica (`kW`) de los electrodomésticos de una casa mediante un modelo **KNN** (obligatorio). El usuario interactúa con una casa 3D (React Three Fiber): cambia estados (`Prendido`, `Apagado/Conectado`, `Apagado/Desconectado`), agrega dispositivos (entrega en camión con zona automática) y elimina solo los que agregó. Los resultados se muestran en un dashboard en Highcharts y **son estimaciones, nunca mediciones reales**.

### 1.1 Reglas de estados (RN-01 de `PROJECT_SPEC.md`)

| Estado | Potencia | Energía (`kWh`) | Carga térmica (`kW`) |
|---|---|---|---|
| `Prendido` | `potencia_activa_kw` | Consumo activo según tiempo | `carga_termica_kw` |
| `Apagado/Conectado` | Solo `consumo_standby_kw` | Consumo fantasma | Mínima o nula, proporcional al standby |
| `Apagado/Desconectado` | `0 kW` | `0 kWh` | `0 kW` |

- Los dispositivos por defecto no muestran botón de eliminar; solo cambian de estado (RN-02).
- Los dispositivos agregados llegan en camión, se ubican en su zona automáticamente y los pedidos hechos antes de que llegue el camión viajan en el mismo (RN-03).

### 1.2 Dashboard

- **KPI:** consumo total acumulado en `kWh` de los dispositivos seleccionados.
- **Gráfica de líneas:** eje X en minutos (progresivo hasta 60), eje Y en `kWh` acumulados; una línea por dispositivo, construida conforme pasa el tiempo.
- **Gráfica de barras:** comparación del consumo estimado entre dispositivos.
- **Proyecciones:** minutos (hasta 60), días, semanas o meses, con aviso visible de que son estimaciones del modelo KNN.

### 1.3 Identidad visual

Azules `#00003D`, `#00276C`, `#014BA0`, `#5B7DCF`, `#96B3FF` y amarillos `#FFF01F`, `#FFD500`, `#FFB703`, `#9E6B00`, `#543800`, sobre superficies oscuras o claras. La aplicación permite alternar entre modo claro y oscuro, inicia en claro y conserva la selección en el navegador; ambos modos deben mantener la paleta azul/amarillo y contraste legible. Sin plantillas genéricas ni componentes no aprobados por el equipo.

### 1.4 Datos energéticos

- Fuente exclusiva: fichas técnicas oficiales y guías energéticas documentadas, registradas en `fuente_documental`.
- Datos por dispositivo: `potencia_activa_kw`, `consumo_standby_kw`, `horas_uso_diario` y `carga_termica_kw`.
- El equipo construye su propio dataset; los valores conservan su unidad y se normalizan antes de entrenar o consultar KNN.
- Nunca mezclar `kW` con `kWh` ni convertir sin los datos de tiempo necesarios.

### 1.5 Administración y reentrenamiento

- CRUD del catálogo restringido al rol `admin` (tabla `usuarios` con roles `admin`/`usuario`), con `bcrypt` y JWT.
- Al crear, editar o eliminar un electrodoméstico, Express llama por HTTP interno a FastAPI (`/retrain`) para reentrenar KNN con los datos vigentes en PostgreSQL.

## 2. Tecnologías obligatorias

| Capa | Tecnologías | Despliegue |
|---|---|---|
| Frontend | JavaScript, React, Material UI, React Three Fiber, Highcharts | Vercel |
| Backend | Node.js, Express, Swagger/OpenAPI, `bcrypt`, JWT, `pg` | Render |
| Servicio ML | Python, FastAPI (`/predict`, `/retrain`), Scikit-learn (KNN), pandas, NumPy, SQLAlchemy, `psycopg2-binary` | Render |
| Base de datos | PostgreSQL | Supabase |

- React Three Fiber es la única librería 3D autorizada, KNN el único algoritmo predictivo y FastAPI una API interna consumida solo por Express.
- Las dependencias auxiliares aprobadas son las listadas en `PLAN.md` (sección 3); cualquier otra requiere aprobación del equipo.

## 3. Principios de desarrollo

- **Arquitectura modular por funcionalidades** en tres capas (Frontend, Backend Express y Servicio ML, ver `PLAN.md`); la interfaz no contiene lógica de ML ni acceso a base de datos.
- **Manejo de errores:** validación, red, base de datos y servicio ML, con mensajes claros acordes a la paleta y sin bloquear la app.
- **Integridad y acceso:** solo datos con respaldo documental y unidad verificada; permisos verificados en el backend.
- **Pruebas y documentación** verificables; trazabilidad mediante Git.

## 4. Convenciones de programación

Nombres descriptivos y consistentes; un archivo, una responsabilidad; comentarios solo cuando el propósito no sea evidente. Carpetas: `Backend/src/{api,auth,dispositivos}`, `ml_service/src/{datos,modelo_knn,api}` y `Frontend/src/{escena_3d,dashboard,dispositivos,admin}`.

## 5. Restricciones no negociables

El proyecto **NO** debe:
1. Usar datos energéticos inventados o sin respaldo documental.
2. Presentar estimaciones como mediciones eléctricas reales.
3. Mezclar `kW` con `kWh` o usar datos sin verificar su unidad.
4. Permitir eliminar dispositivos por defecto.
5. Permitir el CRUD administrativo a usuarios sin rol `admin`.
6. Guardar contraseñas en texto plano.
7. Mezclar ML, acceso a datos y presentación en una misma capa.
8. Sustituir KNN o React Three Fiber sin aprobación del equipo.
9. Cambiar la paleta azul/amarillo, el KPI o las gráficas, o agregar funcionalidades, dependencias o servicios sin aprobación. El cambio entre superficies claras y oscuras de la aplicación está aprobado y no modifica los colores de marca.
10. Declarar exitosas pruebas o procesos no ejecutados y verificados.

## 6. Seguridad y privacidad

- **Datos tratados:** catálogo de electrodomésticos, usuarios y roles.
- **Prohibido guardar o exponer:** contraseñas en texto plano, hashes, tokens en logs y secretos en respuestas de la API.
- **Validaciones:** entradas de la API, JWT, rol `admin` en rutas protegidas (401/403) y datos antes de guardar en PostgreSQL.
- **Secretos:** credenciales de Supabase, clave JWT y URLs internas en variables de entorno (`.env.example` sin valores reales). Servicios externos aprobados: Supabase, Render y Vercel.

## 7. Reglas para el uso de IA

1. Leer `CONSTITUTION.md`, `PROJECT_SPEC.md`, `PLAN.md` y `TASKS.md` antes de implementar.
2. Trabajar una tarea de `TASKS.md` a la vez y relacionar los cambios con sus requisitos.
3. No agregar funcionalidades, dependencias ni datos por iniciativa propia.
4. Preguntar ante contradicciones o decisiones técnicas abiertas.
5. Explicar archivos creados o modificados, riesgos y limitaciones.
6. Reportar pruebas ejecutadas y pendientes por separado; no dar por bueno lo no probado.
7. No generar datos históricos ficticios ni asumir variables de entrada no especificadas.
8. Mantener actualizada la documentación tras cambios aprobados.

## 8. Control de versiones

- **Repositorio:** GitHub (URL pendiente de registrar), con GitHub Flow adaptado: ramas `feature/<nombre>` integradas a `develop` tras revisión.
- **Commits:** `feat(frontend|backend|ml): ...`, `fix(...): ...`, `docs: ...`. Nunca subir secretos.

## 9. Gestión de cambios

Todo cambio de reglas, tecnologías, arquitectura o restricciones se registra, se justifica, se evalúa su impacto, se aprueba por los responsables y se actualizan los documentos afectados.

| Fecha | Cambio | Aprobó |
|---|---|---|
| 2026-11-28 | Creación de la constitución | Equipo |
| 2026-11-30 | Carga térmica, React Three Fiber, FastAPI interno y despliegue Vercel/Render/Supabase | Equipo |
| 2026-12-02 | Síntesis y alineación con `PROJECT_SPEC.md`, `PLAN.md`, `TASKS.md` y `README.md` | Equipo |
| 2026-12-10 | Alternancia persistente claro/oscuro en la aplicación, manteniendo la paleta azul/amarillo | Responsable del proyecto |
