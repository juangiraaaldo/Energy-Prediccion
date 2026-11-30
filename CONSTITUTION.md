# CONSTITUTION.md — Energy-Prediccion

> **Etapa SDD:** 1. Constitución  
> **Propósito:** Definir las reglas, principios, restricciones y decisiones tecnológicas que deberán respetar el equipo de desarrollo y los agentes de IA durante la construcción del proyecto.

| Campo | Valor |
|---|---|
| Proyecto | Energy.Prediccion |
| Versión | 1.0 |
| Responsable | Juan José Giraldo, Juan Andrés Isaza |
| Fecha | 28/11/2026 |
| Estado | Borrador |

## 1. Propósito

Energy.Prediccion será una aplicación orientada a la predicción aproximada del consumo energético y la carga térmica de un hogar mediante un modelo de Machine Learning basado obligatoriamente en el algoritmo K-Nearest Neighbors (KNN).

El aplicativo contará con una representación tridimensional de una casa, mediante la cual el usuario podrá interactuar con los electrodomésticos por defecto, controlar su estado (`Prendido`, `Apagado/Conectado`, `Apagado/Desconectado`), agregar nuevos dispositivos y observar la emisión de carga térmica y el consumo energético estimado.

A partir de los electrodomésticos activos y de sus respectivos datos técnicos respaldados, el sistema procesará la información mediante el modelo KNN para estimar el consumo energético (`kWh`) y la carga térmica (`kW`) del hogar.

Los resultados se visualizarán mediante un dashboard que contendrá:

- **KPI de consumo energético total:** mostrará la cantidad total de energía consumida por los electrodomésticos seleccionados, expresada en kWh.
- **Gráfica de líneas:** representará el consumo energético estimado de cada electrodoméstico durante un periodo de hasta 60 minutos. El eje X representará el tiempo transcurrido en minutos y el eje Y representará el consumo energético.
- **Gráfica de barras:** permitirá identificar cuáles electrodomésticos presentan un mayor consumo energético.

La gráfica de líneas comenzará a construirse progresivamente a medida que transcurra el tiempo. Si todavía no se ha completado una hora, mostrará únicamente los datos correspondientes al tiempo transcurrido. Al completar los 60 minutos, representará el periodo completo.

Los valores mostrados por el dashboard serán estimaciones generadas mediante el modelo predictivo y no deberán presentarse como mediciones eléctricas reales.

### 1.1 Identidad visual

La interfaz deberá utilizar la siguiente paleta de colores:

**Gama de azules:**

- `#00003D`
- `#00276C`
- `#014BA0`
- `#5B7DCF`
- `#96B3FF`

**Gama de amarillos:**

- `#FFF01F`
- `#FFD500`
- `#FFB703`
- `#9E6B00`
- `#543800`

La interfaz tendrá un fondo predominantemente negro, acompañado de algunas superficies y elementos grises.

No se deberán utilizar diseños genéricos o plantillas visuales repetitivas. Las decisiones de diseño deberán responder a la identidad visual y al propósito del proyecto.

No se deberán introducir componentes, funcionalidades o decisiones de diseño que no hayan sido consultados y aprobados previamente por el equipo.

### 1.2 Tratamiento de los datos energéticos

La información de consumo y características técnicas de los electrodomésticos deberá obtenerse exclusivamente de sus fichas técnicas oficiales y guías energéticas documentadas.

Los datos energéticos y térmicos utilizados de cada electrodoméstico serán su potencia activa (`kW`), su consumo en modo espera (`consumo_standby_kw`), sus horas de uso diario documentadas y su carga térmica asociada (`kW`).

A partir de estos datos se construirán los conjuntos de datos necesarios para alimentar el modelo de Machine Learning y realizar las predicciones correspondientes.

El equipo desarrollará su propio dataset para el entrenamiento del modelo KNN.

Los valores deberán conservar su unidad de medida y normalizarse cuando sea necesario para realizar cálculos y comparaciones correctas.

Se deberá distinguir entre potencia eléctrica (kW) y energía consumida (kWh). No se deberán mezclar ambas magnitudes ni realizar conversiones sin contar con los datos necesarios.

No se deberán utilizar consumos inventados, estimaciones sin respaldo documental ni información obtenida de fuentes no autorizadas.

### 1.3 Administración de electrodomésticos

El sistema contará con un CRUD para la administración de electrodomésticos.

Las operaciones de creación, consulta, actualización y eliminación de los registros administrativos estarán restringidas exclusivamente a usuarios con rol de administrador.

Para implementar este control se contará con una tabla de usuarios y un sistema de autenticación y autorización basado en roles.

Las contraseñas deberán protegerse mediante bcrypt y la autenticación utilizará JWT.

### 1.4 Actualización del modelo de Machine Learning

Cuando un administrador registre un nuevo electrodoméstico o modifique información existente, el sistema deberá actualizar el conjunto de datos utilizado por el modelo KNN y realizar el reentrenamiento correspondiente.

El mecanismo de actualización se realizará mediante petición HTTP interna desde el backend Express hacia el servicio Python (FastAPI) para mantener el modelo actualizado con la información disponible en PostgreSQL.

El objetivo es mantener el modelo actualizado con la información disponible en la base de datos.

### 1.5 Modelo tridimensional y visualización

El modelo 3D de la casa será el medio de interacción principal para que el usuario visualice los electrodomésticos por defecto, cambie sus estados (`Prendido`, `Apagado/Conectado`, `Apagado/Desconectado`), agregue nuevos dispositivos mediante la simulación de entrega y observe la carga térmica.

La información seleccionada deberá utilizarse para alimentar el procesamiento del modelo predictivo y actualizar los resultados del dashboard.

La tecnología aprobada por el equipo para implementar el modelo tridimensional es **React Three Fiber**.

### 1.6 Comportamiento de las gráficas

El dashboard deberá presentar información estimada a partir del modelo KNN y de los datos proporcionados por el usuario.

La gráfica de líneas tendrá las siguientes características:

- Eje X: tiempo transcurrido en minutos (progresivo hasta 60 minutos).
- Eje Y: consumo energético acumulado estimado en **kWh** hasta el minuto correspondiente (sin mezclar potencia en `kW` con energía en `kWh`).
- Periodo de visualización: hasta 60 minutos.
- Representación: una línea por electrodoméstico seleccionado.
- Actualización: progresiva, conforme transcurra el tiempo.

La gráfica de barras deberá representar el consumo energético estimado de los electrodomésticos seleccionados, permitiendo compararlos entre sí.

El KPI deberá representar el consumo energético total acumulado de los electrodomésticos seleccionados, expresado en kWh.

Las visualizaciones deberán diferenciar claramente los resultados estimados de las mediciones reales.

## 2. Tecnologías obligatorias

| Tecnología | Uso | Justificación |
|---|---|---|
| JavaScript | Lenguaje de programación | Desarrollo de la interfaz y del backend. |
| React | Biblioteca de frontend | Construcción de la interfaz y estructuración de componentes. |
| Material UI (MUI) | Biblioteca de componentes visuales | Diseño y estructuración de la interfaz. |
| Highcharts | Biblioteca de visualización | Construcción de los KPI y las gráficas del dashboard. |
| React Three Fiber | Representación tridimensional | Visualización 3D interactiva de la casa, estados, carga térmica y animaciones de entrega. |
| Node.js | Entorno de ejecución | Ejecución del backend desarrollado en JavaScript. |
| Express | Framework de backend | Construcción de la API principal y gestión de las solicitudes HTTP. |
| Python | Lenguaje para Machine Learning | Implementación y procesamiento del modelo predictivo. |
| FastAPI | API interna de ML | Exposición de endpoints internos (`/predict`, `/retrain`) consumidos únicamente por Express. |
| Scikit-learn | Biblioteca de Machine Learning | Implementación del algoritmo K-Nearest Neighbors (KNN). |
| Pandas | Procesamiento de datos | Interpretación, organización y manipulación de los datasets. |
| NumPy | Procesamiento numérico | Operaciones y cálculos sobre los datos energéticos y térmicos. |
| PostgreSQL (Supabase) | Sistema de gestión de bases de datos | Almacenamiento persistente en la nube de usuarios y electrodomésticos. |
| SQLAlchemy | ORM y acceso a datos | Interacción con PostgreSQL y recuperación de información para la construcción de datasets desde Python. |
| psycopg2-binary | Driver de PostgreSQL | Conexión entre Python y PostgreSQL. |
| Swagger / OpenAPI | Documentación de API | Documentación, visualización y pruebas de los endpoints disponibles. |
| bcrypt | Seguridad | Hashing de contraseñas antes de almacenarlas. |
| JWT | Autenticación | Gestión de tokens para identificar y autorizar usuarios. |
| Vercel y Render | Servicios de despliegue | Despliegue del frontend en Vercel y de los servicios backend/ML en Render. |

**Consideraciones:**

- React Three Fiber es la única librería 3D autorizada para el proyecto.
- Swagger / OpenAPI se utilizará para documentar y consultar la API. No reemplaza el framework encargado de implementar el backend.
- Node.js y Express estarán encargados del backend principal y de la comunicación con el frontend.
- Python (con FastAPI) estará encargado del procesamiento de datos, carga térmica y modelo KNN mediante API HTTP interna consumida por Express.

## 3. Principios de desarrollo

- **Organización modular:** el código deberá organizarse en módulos y componentes independientes, agrupados según su responsabilidad y funcionalidad.
- **Separación de responsabilidades:** la interfaz gráfica, la lógica de negocio, el acceso a datos y el procesamiento de Machine Learning deberán mantenerse separados.
- **Manejo de errores:** las operaciones deberán contemplar errores de validación, comunicación con la API, acceso a la base de datos y procesamiento del modelo predictivo.
- **Pruebas y documentación:** las funcionalidades deberán contar con pruebas verificables y documentación suficiente para facilitar su mantenimiento.
- **Integridad de los datos:** los datos energéticos y térmicos deberán proceder de fichas técnicas oficiales y conservar su unidad de medida.
- **Consistencia del modelo:** el modelo KNN deberá utilizar los datos disponibles y actualizados en la base de datos.
- **Control de acceso:** las operaciones administrativas deberán estar protegidas mediante autenticación y autorización por roles.
- **Diseño coherente:** los componentes visuales deberán respetar la identidad gráfica definida en esta constitución.
- **Trazabilidad:** los cambios realizados en el proyecto deberán poder identificarse mediante el sistema de control de versiones.
- **Separación tecnológica:** el backend desarrollado en Express y el procesamiento de Machine Learning desarrollado en Python deberán mantener responsabilidades independientes.

**Regla fundamental:** la interfaz gráfica no deberá contener directamente la lógica principal del modelo de Machine Learning ni las operaciones de acceso a la base de datos.

## 4. Convenciones de programación

- **Archivos:** mantener nombres descriptivos y consistentes con la tecnología y el módulo al que pertenecen.
- **Variables y funciones:** utilizar nombres descriptivos que representen claramente su propósito.
- **Clases y módulos:** organizar las clases y módulos de acuerdo con sus responsabilidades, evitando concentrar funcionalidades diferentes en un mismo archivo.
- **Comentarios:** documentar funciones, procesos y decisiones técnicas cuando su propósito o funcionamiento no resulte evidente. Evitar comentarios redundantes.
- **Estructura:** separar frontend, backend, acceso a datos, autenticación y procesamiento de Machine Learning de acuerdo con la arquitectura definida en `PLAN.md`.
- **Consistencia:** mantener un mismo criterio de nomenclatura y organización en todo el proyecto.
- **Modularidad:** evitar archivos que concentren múltiples responsabilidades o funcionalidades no relacionadas.

## 5. Restricciones no negociables

El proyecto NO debe:

1. Utilizar datos de consumo energético inventados o provenientes de fuentes diferentes a las fichas técnicas oficiales de los electrodomésticos.
2. Incorporar funcionalidades, tecnologías, componentes visuales o cambios de alcance sin consultarlos previamente con el equipo.
3. Permitir que usuarios sin rol de administrador ejecuten operaciones de creación, actualización o eliminación de electrodomésticos.
4. Almacenar contraseñas en texto plano.
5. Mezclar la lógica de Machine Learning, el acceso a datos y la presentación visual en una misma capa de responsabilidad.
6. Declarar como exitosas pruebas, implementaciones o procesos que no hayan sido ejecutados y verificados.
7. Sustituir el algoritmo KNN por otro modelo predictivo sin autorización del equipo.
8. Utilizar información energética sin verificar su unidad de medida.
9. Presentar estimaciones del modelo como si fueran mediciones eléctricas reales.
10. Modificar la paleta de colores o introducir una identidad visual diferente sin aprobación del equipo.
11. Incorporar dependencias o servicios externos adicionales sin consultar previamente al equipo.

## 6. Seguridad y privacidad

- **Datos tratados:** información de consumo energético y carga térmica de electrodomésticos, registros de usuarios y roles de acceso.
- **Datos que no se deben guardar:** contraseñas en texto plano, tokens de autenticación en registros de aplicación y credenciales sensibles expuestas.
- **Validaciones obligatorias:** validar los datos recibidos por la API, verificar la autenticación del usuario, comprobar los permisos correspondientes a su rol y validar la información antes de almacenarla en PostgreSQL.
- **Control de acceso:** las operaciones administrativas del CRUD deberán estar restringidas al rol de administrador. La autorización deberá verificarse en el backend y no depender exclusivamente de la interfaz.
- **Protección de contraseñas:** utilizar bcrypt para generar hashes seguros antes de almacenar las contraseñas.
- **Autenticación:** utilizar JWT para la gestión de sesiones y la identificación de usuarios autenticados.
- **Servicios externos aprobados:** Supabase (PostgreSQL), Render (Backend Express y servicio Python FastAPI) y Vercel (Frontend React). Cualquier servicio adicional deberá ser consultado y aprobado por el equipo.
- **Manejo de secretos y credenciales:** las credenciales de PostgreSQL, claves JWT, URLs internas y demás secretos deberán mantenerse fuera del código fuente mediante variables de entorno y no deberán incluirse en el repositorio.
- **Exposición de información:** no se deberán devolver contraseñas, hashes, secretos o información sensible en las respuestas de la API.
- **Validación de permisos:** los endpoints administrativos deberán verificar los roles y permisos antes de ejecutar cualquier operación protegida.

## 7. Reglas para el uso de IA

1. Leer `CONSTITUTION.md` y `PROJECT_SPEC.md` antes de implementar.
2. Respetar las tecnologías y restricciones aprobadas.
3. No agregar funcionalidades por iniciativa propia.
4. Solicitar aclaraciones ante contradicciones o decisiones importantes sin resolver.
5. Trabajar en una tarea verificable a la vez.
6. Explicar los archivos creados o modificados.
7. No declarar pruebas exitosas sin evidencia de ejecución.
8. Informar riesgos, limitaciones y decisiones técnicas.
9. No inventar datos energéticos, especificaciones técnicas, resultados de predicción ni fuentes documentales.
10. No modificar la arquitectura, las tecnologías obligatorias o el alcance sin autorización del equipo.
11. Consultar al equipo cuando exista más de una alternativa técnica válida y la decisión no esté definida.
12. Mantener actualizada la documentación cuando se realicen cambios aprobados.
13. No implementar algoritmos diferentes a KNN para el modelo predictivo sin autorización.
14. No generar datos históricos ficticios para completar gráficas de consumo.
15. No asumir variables de entrada, métodos de entrenamiento o mecanismos de predicción que no hayan sido definidos en la especificación del proyecto.
16. Mantener la separación entre el backend Express y el procesamiento de Machine Learning en Python.
17. No presentar datos estimados como mediciones reales.
18. No cambiar el comportamiento del KPI ni de las gráficas sin aprobación del equipo.

## 8. Control de versiones

- **Repositorio:** repositorio existente en GitHub. URL pendiente de registrar.
- **Flujo de trabajo:** GitHub Flow adaptado al equipo, utilizando `develop` como rama de integración y ramas `feature/...` para desarrollar funcionalidades.
- **Rama principal de integración:** `develop`.
- **Ramas de funcionalidades:** `feature/nombre-de-la-funcionalidad`.
- **Commits:** formato claro indicando tipo y módulo (ej. `feat(frontend): ...`, `fix(backend): ...`, `docs: ...`).
- **Revisiones:** los responsables del proyecto deberán aprobar los cambios que afecten las decisiones establecidas en esta constitución.

### 8.1 Convención de ramas

Se utilizarán las siguientes ramas:

| Rama | Propósito |
|---|---|
| `develop` | Integración de funcionalidades desarrolladas y aprobadas para su incorporación al proyecto. |
| `feature/...` | Desarrollo independiente de nuevas funcionalidades o modificaciones. |

Las funcionalidades deberán desarrollarse en sus respectivas ramas y posteriormente integrarse a `develop` mediante el proceso de revisión que establezca el equipo.

No se deberán incorporar cambios directamente a `develop` sin respetar el proceso de revisión aprobado.

## 9. Gestión de cambios

Cualquier modificación de las reglas, tecnologías, arquitectura o restricciones del proyecto deberá seguir este procedimiento:

1. Registrar la modificación propuesta.
2. Justificar la necesidad del cambio.
3. Evaluar su impacto en la especificación, el plan de desarrollo, la arquitectura y las pruebas.
4. Obtener la aprobación de los responsables del proyecto.
5. Actualizar los documentos afectados.
6. Registrar el cambio en el historial de modificaciones.

| Fecha | Regla modificada | Justificación | Aprobó |
|---|---|---|---|
| 28/11/2026 | Creación de la constitución | Definición inicial de las reglas y restricciones del proyecto | Equipo |
| 28/11/2026 | Propósito, tecnologías y control de versiones | Definición del comportamiento del modelo predictivo, dashboard, backend y flujo de trabajo en GitHub | Equipo |
| 30/11/2026 | Aprobación de carga térmica, React Three Fiber, FastAPI interno y despliegue en Vercel/Render/Supabase | Alineación total con `PROJECT_SPEC.md` y cierre de decisiones pendientes | Equipo |

## 10. Checklist de aprobación

- [ ] Tecnologías definidas y aprobadas.
- [ ] Principios y convenciones documentados.
- [ ] Restricciones explícitas.
- [ ] Seguridad y privacidad consideradas.
- [ ] Reglas para la IA aprobadas.
- [ ] Arquitectura tecnológica definida.
- [ ] Estrategia de control de versiones definida.
- [ ] Dataset de entrenamiento definido.
- [ ] Decisiones pendientes resueltas.
- [ ] Constitución revisada por el equipo.

**Estado final:** Borrador.
