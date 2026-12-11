# Informe de auditoría técnica HCI, atributos y métricas de software — InDrive-DM

**Laboratorio Semana 15 · Unidad 4 · Análisis y Diseño de Software · Universidad Continental**

| Dato | Valor |
| --- | --- |
| Proyecto auditado | InDrive-DM (prototipo académico, no oficial) |
| Repositorio | https://github.com/Smith-conti/InDrive-DM |
| Rama evaluada | `main` |
| Commit evaluado | `d7058806b867a070fdaa886fe6f38141321ac478` |
| Fecha del commit | 2026-12-04 10:30:19 −05:00 |
| Autor del commit | Smith Corvacho Alvarez |
| Fecha de ejecución de la auditoría | 2026-12-10 (mediciones instrumentales del 2026-12-07 al 2026-12-10) |
| Versión de la aplicación | 1.0.0 |
| Entorno | Windows · Node v24.11.1 · npm 11.14.1 · Chrome headless (Playwright 1.65.2) |
| Servidor de pruebas | `vite preview` local en `http://127.0.0.1:4173` (build de producción) |
| Alcance | Código fuente, build, pruebas, accesibilidad, rendimiento y diseño de interacción |
| Restricción respetada | Sin cambios en código de producción, datos, pruebas ni despliegues |

> **Naturaleza de los datos.** Todas las cifras de este informe provienen de archivos de evidencia conservados en `auditoria-semana15/evidencias/` o de los CSV/JSON generados a partir de ellos. No se inventaron métricas. Cuando una medición no pudo realizarse, se indica expresamente como pendiente o no medido.

---

## 1. Introducción

La presente auditoría evalúa el estado real del prototipo InDrive-DM desde cuatro perspectivas complementarias: (a) la evaluación heurística de la interacción humano-computadora (HCI) en sus dos interfaces —pasajero y administración—; (b) los atributos de usabilidad y los atributos estructurales del diseño de software; (c) las métricas de código, pruebas, accesibilidad, responsividad y rendimiento; y (d) el análisis formal del modelo de estados y de las reglas del dominio.

El trabajo se realizó sobre el commit `d705880` de la rama `main`, sin modificar el software auditado. La estrategia consistió en combinar inspección estática del código con ejecución instrumentada del build de producción en un entorno local controlado. Cada resultado cuantitativo se vincula con un archivo de evidencia y con el comando que lo produjo, de modo que la auditoría sea reproducible y verificable.

El informe diferencia de forma explícita cuatro tipos de afirmación:

1. **Resultado medido:** obtenido por una herramienta o prueba ejecutada (por ejemplo, 37 pruebas aprobadas o 4 violaciones de axe-core).
2. **Hallazgo de inspección estática:** deducido de la lectura del código (por ejemplo, ausencia de `ErrorBoundary`).
3. **Inferencia:** consecuencia razonada pero no observada directamente (por ejemplo, el riesgo de una transición inconsistente si se invoca una acción fuera de la UI).
4. **Prueba pendiente:** requiere participantes humanos o entornos no disponibles (por ejemplo, satisfacción o pruebas con lector de pantalla real).

---

## 2. Contexto del caso de estudio

InDrive-DM es un prototipo académico que simula la solicitud y negociación de viajes de la aplicación InDrive en el contexto de Cusco, Perú. El producto se organiza en dos experiencias:

- **Módulo del pasajero:** publicación de una solicitud con origen, destino y tarifa; generación y revelación progresiva de ofertas; aceptación o rechazo; seguimiento del viaje por etapas (`arriving`, `arrived`, `in_trip`); finalización con calificación; historial y ayuda.
- **Panel administrativo web:** resumen con indicadores y gráficos, listado y filtrado de viajes, gestión de conductores, registro y resolución de incidencias y configuración de preferencias (incluido movimiento reducido).

El dominio manejado es local y simulado: no existe autenticación real, pasarela de pago ni backend propio. La persistencia se apoya en `localStorage` (viajes, conductores, incidencias y ajustes) y `sessionStorage` (flujo activo). El mapa consume teselas de OpenStreetMap y rutas del servicio público OSRM.

El sistema visual declarado en `docs/HCI.md` define una paleta con verde de marca `#A7E92F`, texto `#202124`, fondo `#FFFFFF`, superficie secundaria `#F1F3F5` y error `#DC2626`, además de una jerarquía tipográfica de 24/18/16/14 px. La auditoría verifica la implementación real de ese sistema, no su documentación.

---

## 3. Objetivo general

Determinar, con evidencia reproducible, el nivel de calidad del diseño HCI, de los atributos de usabilidad y de los atributos estructurales de InDrive-DM, identificando fortalezas, deficiencias confirmadas y riesgos preventivos, sin modificar el software auditado.

## 4. Objetivos específicos

1. Identificar la versión, arquitectura, módulos, rutas, dependencias, estado y persistencia del proyecto.
2. Evaluar las diez heurísticas de Nielsen de forma diferenciada para pasajero y administración.
3. Evaluar los trece atributos de usabilidad y los trece atributos estructurales de diseño.
4. Obtener métricas reales de tamaño, complejidad, duplicación, cobertura y bundle.
5. Verificar el sistema visual implementado y calcular el contraste cromático según WCAG 2.2 AA.
6. Ejecutar pruebas de accesibilidad, responsividad y rendimiento en un entorno controlado.
7. Modelar formalmente los estados, transiciones, guardas, invariantes y reglas del dominio.
8. Ejecutar la suite existente y una batería funcional de 25 casos.
9. Clasificar hallazgos por severidad, impacto, probabilidad y prioridad, con criterios de aceptación.
10. Generar un paquete de evidencias reproducible y un ZIP final verificable.

## 5. Alcance de la evaluación

**Incluido:**

- Código de producción de `src/` (59 archivos), pruebas existentes (6 archivos) y configuración de build.
- Build de producción servido localmente en `127.0.0.1:4173`.
- Rutas del pasajero (`/app`, `/app/buscando`, `/app/ofertas`, `/app/viaje`, `/app/historial`, `/app/ayuda`) y de administración (`/admin`, `/admin/viajes`, `/admin/conductores`, `/admin/incidencias`, `/admin/configuracion`).
- Estados de interfaz: inicio, solicitud, búsqueda, ofertas, viaje confirmado, viaje completado e inicio de sesión administrativa.
- Evaluación con Chrome headless; no se probaron Safari, Firefox ni dispositivos físicos.

**Excluido:**

- El despliegue en Vercel no fue auditado; todas las mediciones son locales.
- No se evaluó seguridad ofensiva, autenticación real, pagos reales ni concurrencia multiusuario.
- No se realizaron pruebas con participantes humanos, lectores de pantalla reales ni pruebas de usabilidad moderadas.
- No se modificó ni se corrigió ningún defecto.

---

## 6. Metodología

La auditoría siguió cinco fases, representadas en `diagramas/metodologia_hci.mmd`:

| Fase | Actividades | Instrumentos |
| --- | --- | --- |
| 1. Planificación | Lectura de la guía, línea base del repositorio, definición de heurísticas, atributos y criterios | `git`, `package.json`, `docs/HCI.md` |
| 2. Instrumentación | Instalación reproducible, typecheck, pruebas y build | `npm ci`, `tsc`, Vitest 2.1.9, Vite 5.4.21 |
| 3. Recolección | Inspección estática, pruebas funcionales, accesibilidad, responsive y rendimiento | Scripts propios con AST de TypeScript 5.6.3, jscpd 4.0.5, Playwright 1.65.2, axe-core 4.10.2, Lighthouse 13.7.0 |
| 4. Análisis | Evaluación heurística, atributos, trazabilidad y análisis formal | Rúbricas de severidad Nielsen y WCAG 2.2 |
| 5. Entrega | Hallazgos priorizados, informe, gráficos, evidencias y ZIP | Node.js, SVG, Mermaid |

**Criterios de evidencia.** Cada medición conserva su salida original en `evidencias/logs/`, `evidencias/accesibilidad/`, `evidencias/lighthouse/` o `evidencias/cobertura/`. Los scripts que no dependen de paquetes externos quedaron en `auditoria-semana15/scripts/` para permitir su repetición. Las instalaciones de herramientas de medición se hicieron con `npm install --no-save --no-package-lock`, de modo que `package.json` y `package-lock.json` no cambiaron.

**Criterios de severidad.** Para HCI se usó la escala de Nielsen (0 a 4). Para accesibilidad se usaron los impactos de axe-core (critical, serious, moderate, minor) y los umbrales WCAG 2.2 AA. Para los hallazgos técnicos se combinó impacto, probabilidad y alcance en una prioridad P1–P3.

**Validez.** La validez interna se apoya en la repetición de mediciones (tres ejecuciones de Lighthouse) y en la conservación de salidas. La validez externa es limitada: un solo navegador, un solo equipo, datos simulados y ausencia de usuarios reales.

---

## 7. Arquitectura del sistema

InDrive-DM es una SPA React 18 con TypeScript, empaquetada por Vite y estilizada con Tailwind CSS. La organización real es:

| Módulo | Responsabilidad | Evidencia |
| --- | --- | --- |
| `src/routes` | Declaración de 13 rutas (15 declaraciones `<Route>`, 2 índices) | `src/routes/AppRoutes.tsx` |
| `src/pages` | 13 archivos de pantalla: pasajero, administración, inicio y 404 | `src/pages/` |
| `src/components` | 53 componentes en 40 archivos: 13 archivos de UI, pasajero, administración y layout | `metricas_codigo.json` |
| `src/context` | `AppContext` (estado global) y `ToastContext` (notificaciones) | 825 y 122 líneas |
| `src/services` | Persistencia validada y rutas OSRM con caché | `storage.ts`, `routing.ts` |
| `src/utils` | Tarifas, formato, flujo, viajes, geo, ofertas, notificaciones, `cn` | 9 archivos |
| `src/data` | Ubicaciones de Cusco, conductores semilla, motivos, datos iniciales | `locations.ts`, `drivers.ts`, `seed.ts`, `reasons.ts` |
| `src/types` | 41 interfaces y 14 alias de tipo | `types/index.ts` |

**Grafo de dependencias.** El análisis estático de imports (`scripts/import-graph.mjs`) resolvió alias `@/` y rutas relativas sobre 59 nodos y 239 aristas. **No se detectaron ciclos.** Los nodos más acoplados son `utils/cn.ts` (fan-in 26), `types/index.ts` (20), `components/ui/Badge.tsx` (15), `context/AppContext.tsx` (fan-in 14, fan-out 11) y `components/ui/Button.tsx` (13).

```mermaid
flowchart TB
  MAIN[main.tsx] --> APP[App.tsx]
  APP --> ROUTES[AppRoutes · 13 rutas]
  ROUTES --> PAGES[pages/ · pasajero y administración]
  PAGES --> LAYOUT[layout/]
  PAGES --> UI[ui/ · 17 componentes]
  PAGES --> PASS[passenger/ · mapa, ofertas, viaje]
  PAGES --> CTX[AppContext]
  PASS --> CTX
  CTX --> STORAGE[services/storage]
  CTX --> UTILS[utils/ · fare, flow, trips]
  CTX --> DATA[data/ · locations, seed]
  PASS --> ROUTING[services/routing]
  ROUTING --> OSRM[OSRM público]
  STORAGE --> LS[(localStorage)]
  CTX --> SS[(sessionStorage)]
```

El diagrama completo, con servicios externos y persistencia, está en `diagramas/arquitectura.mmd`.

**Gestión de estado y persistencia.** `AppContext` concentra el flujo del pasajero, los viajes, los conductores, las incidencias, los ajustes, los toasts y los temporizadores. El flujo se persiste en `sessionStorage` con la clave `indrive-dm:v1:flow`; los datos en `localStorage` con las claves `indrive-dm:v1:trips`, `:drivers`, `:incidents` y `:settings`. `services/storage.ts` valida el esquema y descarta datos corruptos.

**Servicios externos.** El mapa usa teselas de OpenStreetMap y rutas de `router.project-osrm.org` con tiempo de espera de 6,5 s y caché de 60 rutas. Si la red falla, el mapa cae a una geometría aproximada (comportamiento verificado en CP-22).

---

## 8. Evaluación heurística HCI

Se evaluaron 20 criterios: las 10 heurísticas de Nielsen aplicadas por separado al módulo del pasajero y al panel administrativo. El detalle completo —criterio, pantalla, evidencia, archivo/línea, resultado, problema, severidad y recomendación— está en `EVALUACION_HEURISTICA.csv`.

**Distribución global:** 9 criterios cumplen, 10 cumplen parcialmente y 1 no cumple.

| Heurística | Pasajero | Administración | Severidad máxima |
| --- | --- | --- | --- |
| HN-01 Visibilidad del estado | Cumple | Cumple | 0 |
| HN-02 Correspondencia con el mundo real | Cumple | Cumple | 0 |
| HN-03 Control y libertad | Cumple parcialmente | Cumple parcialmente | 2 |
| HN-04 Consistencia y estándares | Cumple parcialmente | Cumple parcialmente | 2 |
| HN-05 Prevención de errores | **No cumple** | Cumple parcialmente | 3 |
| HN-06 Reconocimiento antes que recuerdo | Cumple | Cumple | 0 |
| HN-07 Flexibilidad y eficiencia | Cumple parcialmente | Cumple | 1 |
| HN-08 Diseño estético y minimalista | Cumple | Cumple | 0 |
| HN-09 Recuperación de errores | Cumple parcialmente | Cumple parcialmente | 2 |
| HN-10 Ayuda y documentación | Cumple parcialmente | Cumple parcialmente | 1 |

**Fortalezas.** La visibilidad del estado es sólida: temporizador de búsqueda, revelación progresiva de ofertas, barra de etapas, badges y toasts con `role="status"`. El vocabulario, la moneda y las ubicaciones corresponden al dominio peruano. El panel conserva filtros en la URL y muestra conteos de resultados. La estética es coherente y la acción principal es evidente.

**Deficiencias.**

- **HN-05 (pasajero), severidad 3:** la tarifa se corrige en silencio (F-01). El usuario cree publicar un importe distinto al que escribió.
- **HN-03 (ambos), severidad 2 y 1:** no hay deshacer tras rechazar una oferta ni edición de origen/destino durante la búsqueda; la cancelación administrativa no registra autor ni permite reversión.
- **HN-04 (ambos), severidad 2:** salto de jerarquía `h1 → h3` en ofertas y colores hexadecimales fuera de tokens en SVG y gráficos.
- **HN-09 (ambos), severidad 2 y 1:** los errores de tarifa no se explican y no existe `ErrorBoundary` global; la recuperación de datos corruptos descarta el conjunto sin exportarlo.
- **HN-10 (ambos), severidad 1:** la ayuda no explica cómo funcionan la negociación, el temporizador ni el ciclo de vida de las incidencias.

El gráfico `graficos/heuristicas.svg` resume la distribución por módulo.

---

## 9. Atributos de usabilidad

Se evaluaron los 13 atributos solicitados. El detalle (definición, aplicación, evidencia, método, métrica, resultado, limitación y recomendación) está en `ATRIBUTOS_DISENO.csv` (bloque AU).

| Código | Atributo | Resultado | Evidencia principal |
| --- | --- | --- | --- |
| AU-01 | Eficacia | 88,0 % (22/25); no cumple la meta de 95 % | `resultados_funcionales.json` |
| AU-02 | Eficiencia | No medido con usuarios; CP-01 automatizado en 486 ms | `resultados_funcionales.json` |
| AU-03 | Memorabilidad | No medido | Requiere sesión diferida |
| AU-04 | Satisfacción | No medido | Requiere encuesta |
| AU-05 | Facilidad de aprendizaje | No medido | Requiere usuarios nuevos |
| AU-06 | Accesibilidad | 89,7 % contraste; 76,9 % estados axe limpios; 90,2 % objetivos ≥ 24 px | `contraste.csv`, `resumen_axe.json`, `objetivos_tactiles.json` |
| AU-07 | Consistencia visual | 90,0 % (36/40 archivos sin hex directos) | Inspección de `src/` |
| AU-08 | Adaptabilidad | 100 % (25/25 combinaciones sin desbordamiento) | `responsive.json` |
| AU-09 | Tolerancia a errores | 40,0 % (2/5 escenarios recuperados) | CP-22, CP-23 y CP-05–07 |
| AU-10 | Control del usuario | Parcial: 2 de 3 flujos destructivos con salida previa; 0 con reversión | CP-13, CP-21 |
| AU-11 | Retroalimentación | 100 % de las acciones críticas evaluadas | Toasts y badges |
| AU-12 | Comprensibilidad | Parcial: textos claros, lógica de negociación opaca | Inspección |
| AU-13 | Carga cognitiva | No evaluado con usuarios; densidad media-alta en ofertas | Inspección |

### 9.1 Métricas de usabilidad

| Código | Atributo | Fórmula | Unidad | Muestra | Herramienta | Meta | Resultado | Cumplimiento |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MU-01 | Eficacia | tareas correctas / tareas ejecutadas × 100 | % | 25 casos | Playwright | ≥ 95 % | 88,0 % | No cumple |
| MU-02 | Eficiencia | suma de tiempos / tareas completadas | s | 1 tarea (CP-01) | Playwright | ≤ 20 s humano | No medido; 0,486 s de máquina | Pendiente |
| MU-03 | Tasa de errores | intentos con error / intentos × 100 | % | 25 casos | Playwright | ≤ 5 % | 12,0 % | No cumple |
| MU-04 | Satisfacción | suma de puntuaciones / participantes | 1–5 | 0 | Encuesta | ≥ 4,0 | No medido | Pendiente |
| MU-05 | Facilidad de aprendizaje | nuevos que completan sin ayuda / total × 100 | % | 0 | Sesión con usuarios | ≥ 90 % | No medido | Pendiente |
| MU-06 | Consistencia visual | componentes conformes / evaluados × 100 | % | 40 archivos | Inspección | ≥ 95 % | 90,0 % | No cumple |
| MU-07 | Adaptabilidad | resoluciones conformes / evaluadas × 100 | % | 25 | Playwright | 100 % | 100 % | Cumple |
| MU-08 | Accesibilidad | elementos conformes / evaluados × 100 | % | 29 pares, 13 estados, 41 objetivos | axe + cálculo WCAG | ≥ 95 % | 89,7 % / 76,9 % / 90,2 % | No cumple global |

> **Advertencia metodológica.** Los tiempos de Playwright son tiempos de procesamiento automatizado; no representan el tiempo que necesita una persona. Las tasas de éxito de la suite funcional no son tasas de éxito de usuarios reales. Satisfacción, memorabilidad y aprendizaje no pueden sustituirse con pruebas automatizadas.

---

## 10. Atributos estructurales de diseño

Se evaluaron los 13 atributos estructurales. El detalle está en `ATRIBUTOS_DISENO.csv` (bloque AD).

| Código | Atributo | Resultado | Evidencia |
| --- | --- | --- | --- |
| AD-01 | Modularidad | Cumple parcialmente | 11 módulos, 0 ciclos; `AppContext` concentra el estado |
| AD-02 | Abstracción | Cumple | 41 interfaces, 14 alias, servicios aislados |
| AD-03 | Encapsulamiento | Cumple parcialmente | El valor del contexto expone más de 30 campos y funciones |
| AD-04 | Cohesión | Baja en `AppContext`; alta en `utils` | 825 líneas, 17 callbacks, 11 efectos |
| AD-05 | Acoplamiento | Cumple parcialmente | `AppContext` fan-in 14, fan-out 11 |
| AD-06 | Reutilización | Cumple | 13 archivos de UI y 53 componentes; `Button` fan-in 13, `Badge` 15 |
| AD-07 | Mantenibilidad | Cumple parcialmente | Complejidad media 2,10; máxima 38; 6 funciones > 15 |
| AD-08 | Testabilidad | Baja | Cobertura de líneas 6,93 %; 0 % en páginas y contexto |
| AD-09 | Flexibilidad | Cumple parcialmente | Tokens centralizados; reglas de negocio acopladas al provider |
| AD-10 | Portabilidad | Cumple parcialmente | SPA estática; mapa y rutas requieren red |
| AD-11 | Integridad | Cumple parcialmente | Persistencia estable; validación de dominio incompleta |
| AD-12 | Fiabilidad | Cumple parcialmente | 37/37 pruebas y build correctos; sin `ErrorBoundary` |
| AD-13 | Separación de responsabilidades | Cumple parcialmente | `AppContext` mezcla dominio, persistencia, toasts y timers |

**Componentes y funciones críticas.**

| Archivo | Líneas | Observación |
| --- | --- | --- |
| `src/context/AppContext.tsx` | 825 | 17 `useCallback`, 11 `useEffect`, más de 30 miembros expuestos |
| `src/pages/Passenger/TripPage.tsx` | 474 | Complejidad ciclomática 38 en el componente |
| `src/pages/Admin/TripsPage.tsx` | 446 | Complejidad 25; tabla, filtros, paginación y modales |
| `src/components/passenger/MapView.tsx` | 345 | Complejidad 22; Leaflet, rutas y marcadores |
| `src/styles/index.css` | 162 | Tokens, foco, movimiento reducido y estilos de Leaflet |

**Código duplicado.** `jscpd 4.0.5` detectó 8 clones, 95 líneas duplicadas de 12.042 (0,79 %) y 799 tokens de 102.611 (0,78 %). La duplicación se concentra en TSX (1,37 %). No es un problema grave, pero los bloques de leyenda y tarjetas del resumen administrativo son candidatos claros a extracción.

**Dependencias circulares.** El script propio de imports no encontró ciclos. La deuda estructural no está en el grafo, sino en la concentración de responsabilidades de `AppContext`.

---

## 11. Métricas de diseño

Se calcularon 75 métricas reproducibles. El listado completo, con valor, unidad, herramienta, evidencia e interpretación, está en `RESULTADOS_METRICAS.csv`; el consolidado estructurado está en `RESULTADOS.json`. Los criterios de cálculo se documentan en `metricas_codigo.json`.

### 11.1 Tamaño y estructura

| Métrica | Valor | Evidencia |
| --- | --- | --- |
| Archivos de producción | 59 | `metricas_codigo.json` |
| Archivos de prueba | 6 | `metricas_codigo.json` |
| Líneas totales de producción | 8.362 | `metricas_codigo.json` |
| Líneas efectivas de producción | 7.644 | `metricas_codigo.json` |
| Líneas de comentario | 89 | `metricas_codigo.json` |
| Líneas en blanco | 629 | `metricas_codigo.json` |
| Líneas totales de pruebas | 403 (353 efectivas) | `metricas_codigo.json` |
| Componentes React | 53 en 40 archivos | `metricas_codigo.json` |
| Funciones de producción | 508 | `metricas_codigo.json` |
| Interfaces / alias de tipo | 41 / 14 | `metricas_codigo.json` |
| Módulos funcionales | 11 | `metricas_codigo.json` |
| Rutas | 13 (15 declaraciones) | `AppRoutes.tsx` |
| Dependencias de producción / desarrollo | 7 / 14 | `package.json` |

La partición de líneas cumple `efectivas + comentario + blancas = totales`; las líneas en blanco dentro de literales de plantilla se contabilizan como blancas para evitar doble conteo.

### 11.2 Complejidad ciclomática

Fórmula aplicada: `CC = 1 + if + ternario + for + for-in + for-of + while + do + case + catch + && + || + ??`. No se incluyen funciones anidadas en la función contenedora.

| # | Función | Archivo:línea | Complejidad |
| --- | --- | --- | --- |
| 1 | `TripPage` | `src/pages/Passenger/TripPage.tsx:39` | 38 |
| 2 | `TripsPage` | `src/pages/Admin/TripsPage.tsx:42` | 25 |
| 3 | `MapView` | `src/components/passenger/MapView.tsx:69` | 22 |
| 4 | `buildSeed` | `src/data/seed.ts:119` | 22 |
| 5 | `RequestPage` | `src/pages/Passenger/RequestPage.tsx:32` | 19 |
| 6 | `OffersPage` | `src/pages/Passenger/OffersPage.tsx:25` | 16 |
| 7 | `AdminRequestAlerts` | `src/components/admin/AdminRequestAlerts.tsx:24` | 15 |
| 8 | `HistoryPage` | `src/pages/Passenger/HistoryPage.tsx:26` | 15 |
| 9 | `DriversPage` | `src/pages/Admin/DriversPage.tsx:28` | 14 |
| 10 | Función anónima de progreso | `src/components/passenger/TripProgress.tsx:25` | 12 |
| — | `fetchStreetRoute` | `src/services/routing.ts:40` | 11 |

Promedio global: **2,10**; máximo: **38**; 11 funciones superan 10 y 6 superan 15. Los umbrales son propios de la auditoría y se aplican de forma descriptiva, no como certificación.

### 11.3 Cobertura

| Métrica | Cobertura | Cubiertas / totales |
| --- | --- | --- |
| Líneas | 6,93 % | 438 / 6.313 |
| Sentencias | 6,93 % | 438 / 6.313 |
| Funciones | 35,29 % | 30 / 85 |
| Ramas | 61,48 % | 91 / 148 |

Solo las utilidades y `data/drivers.ts` tienen cobertura: `utils/notifications.ts` 100 %, `utils/offers.ts` 100 %, `utils/id.ts` 94,11 %, `utils/flow.ts` 93,44 %, `utils/fare.ts` 89,47 %, `utils/trips.ts` 88,28 %, `utils/geo.ts` 81,25 %, `utils/format.ts` 78,72 %. **Páginas, contexto, componentes, rutas y servicios están al 0 %** (47 archivos). El detalle por archivo está en `evidencias/cobertura/resumen_cobertura.csv`.

### 11.4 Bundle de producción

| Recurso | Sin comprimir | gzip |
| --- | --- | --- |
| `chart-vendor` | 413,55 kB | 111,66 kB |
| `react-vendor` | 164,50 kB | 53,68 kB |
| `index` JS | 162,35 kB | 40,59 kB |
| `map-vendor` | 153,83 kB | 44,86 kB |
| CSS | 44,78 kB | 12,79 kB |
| `icons-vendor` | 25,90 kB | 5,50 kB |
| HTML | 1,11 kB | 0,55 kB |
| **Total** | **966,02 kB** | **269,63 kB** |

El chunk de gráficos se descarga en la ruta `/app` aunque los gráficos solo se usan en administración; Lighthouse estima 90.428 bytes sin usar en esa ruta (F-13).

---

## 12. Evaluación del sistema visual

**Paleta implementada.** Los 15 tokens de `src/styles/index.css` coinciden con `docs/HCI.md`: `brand #A7E92F`, `brand-strong #8FD11D`, `ink #202124`, `surface #FFFFFF`, `surface2 #F1F3F5`, `muted #5B616E`, `danger #DC2626`, `danger-strong #B91C1C`, `warning #B45309`, `warning-bg #FEF3C7`, `info #1D4ED8`, `info-bg #DBEAFE`, `success #15803D`, `success-bg #DCFCE7` y `focus #202124`.

**Tipografía implementada.** `PageHeader` usa `text-2xl` (24 px) para `h1` y `text-sm` (14 px) para la descripción; los `h2` usan `text-lg` (18 px); el cuerpo usa 16 px y las etiquetas 12–14 px. La jerarquía real coincide con la referencia de la semana 13. La familia es Roboto con respaldo en Segoe UI y `system-ui`.

**Espaciado y alineación.** La escala de Tailwind (4 px) se aplica de forma consistente; las tarjetas usan `rounded-xl`/`rounded-2xl`, sombra `card` y rejillas de 1–3 columnas que colapsan en móvil. Los formularios comparten `Field` (altura mínima 44 px), los botones `Button` (40–48 px) y los estados `Badge`.

**Consistencia de tokens.** 36 de 40 archivos de componentes no contienen colores hexadecimales directos. Las excepciones son `MapView.tsx` (colores de Leaflet), `HomePage.tsx` (SVG ilustrativo), `OverviewPage.tsx` (gráficos Recharts) y `Avatar.tsx` (color por defecto). Son escapes justificables en parte, pero impiden cambiar la paleta desde un único punto.

**Estados y retroalimentación.** Los estados vacíos usan `EmptyState` con acción; los errores de formulario son inline y enfocan el primer campo inválido; los toasts usan `role="status"`; los diálogos usan `Modal`/`ConfirmDialog` con Escape y devolución de foco. La excepción es la tarifa, que no comunica la corrección.

**Diferencias respecto de la propuesta.** No se detectaron desviaciones de paleta ni de jerarquía tipográfica. Las diferencias son de implementación: colores directos en gráficos/SVG y un salto semántico de encabezados en las tarjetas de oferta.

---

## 13. Evaluación de contraste

Fórmula WCAG 2.2: `CR = (L_mayor + 0,05) / (L_menor + 0,05)`, con luminancia relativa sRGB. Umbrales: 4,5:1 para texto normal, 3:1 para texto grande y componentes gráficos o estados.

Se evaluaron 31 pares; **29 son combinaciones reales** y 2 son teóricos/excepción (botón deshabilitado e icono decorativo). De los 29 reales, **26 cumplen (89,7 %)** y 3 fallan.

| ID | Componente | Texto / fondo | Contraste | Umbral | Resultado |
| --- | --- | --- | --- | --- | --- |
| C-18 | Placeholder de campos (`muted/70` sobre blanco) | `#8C909A` / `#FFFFFF` | 3,20:1 | 4,5:1 | **No cumple** |
| C-21 | Estrella seleccionada (`brand-strong` sobre blanco) | `#8FD11D` / `#FFFFFF` | 1,86:1 | 3,0:1 | **No cumple** |
| C-22 | Estrella vacía (`ink/25` sobre blanco) | `#C7C8C8` / `#FFFFFF` | 1,68:1 | 3,0:1 | **No cumple** |
| C-10 | Alerta de advertencia | `#B45309` / `#FEF3C7` | 4,51:1 | 4,5:1 | Cumple al límite |
| C-12 | Estado de éxito | `#15803D` / `#DCFCE7` | 4,57:1 | 4,5:1 | Cumple al límite |
| C-08 | Botón destructivo | `#FFFFFF` / `#DC2626` | 4,83:1 | 4,5:1 | Cumple |

El resto de pares (texto principal 16,10:1; secundario 6,21:1; botón de marca 10,99:1; foco 16,10:1; pin del mapa 10,99:1) supera los umbrales. Los 31 pares están en `evidencias/logs/contraste.csv` y el gráfico en `graficos/contraste.svg`.

**Lectura.** Los fallos afectan ayudas de formulario y la calificación por estrellas. El placeholder al 70 % de opacidad es una decisión estética que sacrifica legibilidad; las estrellas usan el verde de marca como estado seleccionado, insuficiente sobre blanco. Ambos son corregibles sin cambiar la identidad visual.

---

## 14. Evaluación de accesibilidad

**Instrumentos.** axe-core 4.10.2 sobre 13 estados (inicio, solicitud, historial, ayuda, cinco pantallas administrativas, búsqueda, ofertas, viaje confirmado y viaje completado) y Lighthouse 13.7.0 en `/app`. La versión del motor quedó vacía en el resumen de axe (limitación menor documentada).

### 14.1 Violaciones detectadas

| Pantalla | Regla | Impacto | Nodos | Criterio relacionado |
| --- | --- | --- | --- | --- |
| `/admin` | `aria-hidden-focus` | Serious | 2 | WCAG 4.1.2 / 2.4.3 |
| `/app/ofertas` | `label` | **Critical** | 1 (`#offer-fare`) | WCAG 1.3.1 / 4.1.2 |
| `/app/ofertas` | `heading-order` | Moderate | 1 | WCAG 1.3.1 |
| `/app/viaje` | `target-size` | Serious | 1 (marcador 34×34) | WCAG 2.5.8 |

Total: **4 violaciones en 3 estados**; **10 de 13 estados sin violaciones (76,9 %)**. El detalle por página está en `evidencias/accesibilidad/resumen_axe.json` y los JSON individuales en `evidencias/accesibilidad/axe_*.json`.

### 14.2 Navegación por teclado y foco

- CP-21 verificó que el enlace «Saltar al contenido principal» es el primer elemento enfocable en una carga nueva y que Escape cierra el diálogo devolviendo el foco a «Cancelar solicitud».
- **Brecha confirmada:** tras una navegación SPA el foco no se restablece; el primer Tab puede continuar desde el último elemento usado. No hay anuncio del título de la nueva pantalla.
- El foco visible está definido globalmente con `outline: 3px solid` y `outline-offset: 2px`; sobre fondos oscuros cambia a verde de marca.

### 14.3 Etiquetas, ARIA y semántica

- El campo `#offer-fare` no tiene `label`, `aria-label` ni `aria-labelledby` (F-02).
- Los gráficos de Recharts se envuelven en `aria-hidden="true"` pero contienen nodos enfocables (F-08).
- La marca usa un `aria-label` que no contiene todo el texto visible (F-09).
- Las tarjetas de oferta usan `h3` sin `h2` intermedio (F-07).
- Los iconos decorativos usan `aria-hidden`; los botones tienen texto o etiqueta.

### 14.4 Objetivos táctiles

A 375 px se midieron 41 objetivos: 24 en `/app` y 17 en `/admin/viajes`.

| Umbral | Conformes | Porcentaje | Ejemplos problemáticos |
| --- | --- | --- | --- |
| ≥ 24 px (WCAG 2.2 AA) | 37 / 41 | 90,2 % | Enlaces de atribución de Leaflet (14 px de alto), skip link (1×1) |
| ≥ 44 px (AAA, no exigido por AA) | 19 / 41 | 46,3 % | Botones «Ver detalle» (40 px), navegación (40×44), zoom (36×36) |

### 14.5 Contraste, movimiento y alternativas textuales

- Contraste: 89,7 % de pares reales conformes (sección 13).
- Movimiento reducido: implementado por `prefers-reduced-motion` y por el ajuste `data-reduce-motion="true"` del panel.
- Alternativas textuales: el mapa tiene región y texto alternativo; los gráficos exponen `role="img"` y descripción, aunque su contenido interno sigue siendo enfocable.
- Ampliación de texto y zoom 200 %: **no verificados**; quedan pendientes.

> axe-core y Lighthouse detectan barreras automatizables; **no certifican accesibilidad**. La conformidad WCAG completa requiere revisión manual y pruebas con tecnología de asistencia.

---

## 15. Evaluación responsiva

Se ejecutaron 25 combinaciones (5 rutas × 5 resoluciones) con Playwright, midiendo `scrollWidth` contra `innerWidth` y capturando pantalla.

| Ruta | 375×812 | 390×844 | 768×1024 | 1024×768 | 1440×900 |
| --- | --- | --- | --- | --- | --- |
| `/app` | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| `/app/historial` | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| `/app/ayuda` | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| `/admin` | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| `/admin/viajes` | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |

**Resultado: 25/25 sin desbordamiento horizontal (100 %).** Las capturas están en `evidencias/capturas/responsive_<ancho>x<alto>_<pantalla>.png` y la matriz en `evidencias/logs/responsive.json`. CP-24 añadió 10 combinaciones adicionales con el mismo resultado.

**Comportamientos observados.** En móvil la navegación se convierte en barra inferior con iconos; las tablas administrativas se transforman en tarjetas; el mapa conserva altura utilizable; los diálogos caben en el ancho y los formularios apilan sus campos. No se probaron orientación horizontal, tablets plegables ni zoom 200 %.

---

## 16. Análisis de diseño formal

El modelo real distingue dos capas que **no deben confundirse**:

- **Estado del flujo de interfaz (`FlowStatus`, en `sessionStorage`):** `idle`, `searching`, `offers`, `confirmed`, `completed`.
- **Estado persistido del viaje (`TripStatus`, en `localStorage`):** `pendiente`, `confirmado`, `finalizado`, `cancelado`.
- **Subestado de etapa (`TripStage`):** `arriving`, `arrived`, `in_trip`, con duraciones simuladas de 8 s, 4 s y 14 s.

Correspondencia: `searching`/`offers` → viaje `pendiente`; `confirmed` → viaje `confirmado` + etapa; `completed` → viaje `finalizado`; la cancelación deja el viaje en `cancelado` y el flujo vuelve a `idle`.

El diagrama UML está en `diagramas/estados.mmd`.

### 16.1 Estados y transiciones

| # | Desde | Evento | Hacia | Guarda implementada | Fuente |
| --- | --- | --- | --- | --- | --- |
| 1 | `idle` | `publishRequest` | `searching` | Origen y destino existentes; tarifa ajustada | `AppContext:287-332` |
| 2 | `searching` | Temporizador | `offers` | Ofertas generadas | `AppContext:254-285` |
| 3 | `searching` | `cancelSearch` | `idle` | `tripId` presente | `AppContext:334-358` |
| 4 | `offers` | `acceptOffer` | `confirmed.arriving` | Oferta pendiente y `tripId` | `AppContext:360-404` |
| 5 | `offers` | `rejectOffer` | `offers` | Oferta pendiente | `AppContext:406-419` |
| 6 | `offers` | `updateFare` | `searching` | `request` y `tripId` | `AppContext:444-470` |
| 7 | `offers` | `requestMoreOffers` | `offers` | `request` presente | `AppContext:421-443` |
| 8 | `confirmed.arriving` | `advanceStage` | `confirmed.arrived` | `status=confirmed` y etapa `arriving` | `AppContext:472-487` |
| 9 | `confirmed.arrived` | `advanceStage` | `confirmed.in_trip` | `status=confirmed` y etapa `arrived` | `AppContext:489-505` |
| 10 | `confirmed.in_trip` | `advanceStage` | `completed` | `status=confirmed` | `AppContext:507-529` |
| 11 | `confirmed.*` | `cancelTrip` | `idle` | `status=confirmed` y motivo | `AppContext:547-586` |
| 12 | `completed` | `rateTrip` | `completed` | Viaje existente | `AppContext:587-607` |
| 13 | `completed` | `finishFlow` | `idle` | Sin guarda adicional | `AppContext:608` |
| 14 | `offers`/`confirmed` | `cancelTripByAdmin` | `idle` si es el viaje activo | Estado pendiente o confirmado | `AppContext:691-733` |

### 16.2 Precondiciones y postcondiciones

| Acción | Precondición | Postcondición |
| --- | --- | --- |
| `publishRequest` | Origen y destino existen; tarifa numérica | Flujo `searching`; viaje `pendiente` creado; timer activo |
| `cancelSearch` | Flujo con `tripId` | Viaje `cancelado` con motivo; flujo `idle`; timer cancelado |
| `acceptOffer` | Oferta existente y `pending`; `tripId` presente | Viaje `confirmado` con conductor; flujo `confirmed.arriving`; resto de ofertas rechazadas |
| `rejectOffer` | Oferta `pending` | Oferta `rejected`; resto del flujo intacto |
| `updateFare` | `request` y `tripId`; tarifa numérica | Tarifa ajustada; nuevas ofertas; flujo `searching` |
| `advanceStage` | Flujo `confirmed`; etapa actual | Etapa siguiente o viaje `finalizado`; timestamps actualizados |
| `cancelTrip` | Flujo `confirmed`; motivo no vacío | Viaje `cancelado`; flujo `idle` |
| `rateTrip` | Viaje existente; puntuación 1–5 | Calificación y comentario persistidos |

### 16.3 Invariantes y restricciones

**Invariantes:**

1. Un viaje confirmado tiene exactamente un conductor asignado.
2. Un viaje finalizado o cancelado no vuelve a estar activo.
3. El flujo `completed` conserva el `tripId` para calificar y consultar el historial.
4. La tarifa persistida pertenece a `[500, 20000]` centavos.
5. Los datos persistidos solo se recargan si cumplen el esquema.

**Restricciones lógicas:**

- No se puede aceptar una oferta inexistente o ya resuelta.
- No se puede avanzar de etapa si el flujo no está `confirmed`.
- No se puede cancelar dos veces el mismo viaje.
- El destino debe ser distinto del origen (verificada solo en la UI).

### 16.4 Matriz de transiciones permitidas y prohibidas

| Estado actual | publicar | aceptar | rechazar | cambiar tarifa | avanzar | cancelar | calificar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `idle` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `searching` | ✗ | ✗ | ✗ | ⚠ sin guarda | ✗ | ✓ | ✗ |
| `offers` | ✗ | ✓ | ✓ | ✓ | ✗ | ⚠ sin guarda | ✗ |
| `confirmed` | ✗ | ✗ | ✗ | ⚠ sin guarda | ✓ | ✓ | ✗ |
| `completed` | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |

`✓` permitida y protegida · `⚠` permitida por la implementación pero sin guarda de estado explícita · `✗` no alcanzable por la UI.

### 16.5 Estados inalcanzables e inconsistencias posibles

- No existe un camino directo de `offers` a `completed`: la finalización exige pasar por `confirmed` y por las tres etapas. Es correcto.
- `completed` solo se alcanza desde `in_trip`; no se detectó un estado final inalcanzable.
- **Riesgo 1:** `acceptOffer`, `rejectOffer`, `updateFare`, `requestMoreOffers` y `cancelSearch` no comprueban `flow.status`. La protección depende de que la UI no las invoque fuera de contexto (F-14).
- **Riesgo 2:** `publishRequest` no verifica que origen y destino sean distintos ni que el método de pago sea válido; esas reglas viven en la UI (F-15).
- **Riesgo 3:** una llamada obsoleta (stale closure) a `updateFare` podría devolver un flujo confirmado a `searching`; no se reprodujo por la UI actual, pero la guarda no lo impide.
- **No se realizó model checking.** El análisis es de inspección y ejecución de casos, no una verificación matemática exhaustiva.

---

## 17. Reglas y transiciones

| ID | Expresión lógica | Precondición | Postcondición | Implementación | Caso | Resultado | Riesgo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RF-01 | `originId ∈ LOCATIONS ∧ destinationId ∈ LOCATIONS` | Formulario | Solicitud creada | `RequestPage:82-95`; `AppContext:289-294` | CP-02, CP-03 | Cumple | Bajo |
| RF-02 | `originId ≠ destinationId` | Origen y destino elegidos | Se impide publicar | `RequestPage:86-88`; ausente en `publishRequest` | CP-04 | Cumple en UI; no en dominio | Medio |
| RF-03 | `500 ≤ fare ≤ 20000` | Tarifa ingresada | Tarifa aceptada o corregida | `fare.ts:7-10`; `FareStepper:33-42` | CP-05–07 | **No cumple**: corrección silenciosa | Alto |
| RF-04 | `paymentMethod ∈ {efectivo, en_linea}` | Pago elegido | Solicitud con pago válido | Radios de `RequestPage`; sin validación en `AppContext:288-304` | CP-08 | Cumple en UI; no en dominio | Medio |
| RF-05 | `status(flow)=offers ∧ offer.status=pending` | Oferta visible | Viaje confirmado | `AppContext:360-364` (no valida `flow.status`) | CP-12 | Cumple por la UI; guarda incompleta | Medio |
| RF-06 | `driverId ≠ null` antes de `in_trip` | Viaje confirmado | Viaje iniciado | `AppContext:489-505` | CP-12, CP-14 | Cumple | Bajo |
| RF-07 | `trip.status=cancelado → ¬advanceStage` | Viaje cancelado | Sin avance de etapa | `AppContext:472-473`; `691-733` | CP-13 | Cumple | Bajo |
| RF-08 | Un solo `driverId` por viaje | Aceptar oferta | Resto de ofertas rechazadas | `AppContext:386-400` | CP-12 | Cumple | Bajo |
| RF-09 | `idle → searching → offers → confirmed → completed` | Evento de transición | Estado siguiente | `AppRoutes`; `AppContext` | CP-25 | Cumple en rutas; guardas parciales | Medio |
| RF-10 | Persistencia coherente entre flujo y viajes | Cambio de estado | Almacenamiento coherente | `AppContext:165-253`; `storage.ts` | CP-16, CP-23 | Cumple; la recuperación descarta datos corruptos | Bajo |

**Hipótesis preliminares de la guía:**

| Hipótesis | Clasificación | Sustento |
| --- | --- | --- |
| H-01 Corrección silenciosa de tarifas | **Confirmada** | CP-05 (-10 → 5,00), CP-06 (9999 → 200,00), CP-07 («abc» → valor previo), sin mensaje |
| H-02 Transiciones de estado | **Parcialmente confirmada** | `advanceStage` y `cancelTrip` validan estado; las acciones de oferta y búsqueda no |
| H-03 Complejidad de AppContext | **Confirmada** | 825 líneas, 17 callbacks, 11 efectos, fan-in 14, fan-out 11 |
| H-04 Consistencia visual | **Parcialmente confirmada** | 36/40 archivos sin hex directos; salto de encabezados y colores en gráficos/SVG |

---

## 18. Pruebas automatizadas

Se ejecutaron los comandos oficiales del proyecto sin modificar pruebas ni código.

| Comando | Código de salida | Duración | Resultado | Evidencia |
| --- | --- | --- | --- | --- |
| `npm ci` | 0 | — | 285 paquetes instalados; 8 vulnerabilidades (4 moderadas, 2 altas, 2 críticas) | `evidencias/logs/01-npm-ci.log` |
| `npm run typecheck` | 0 | 3,1 s | Sin errores de TypeScript 5.6.3 | `evidencias/logs/02-typecheck.log` |
| `npm test` | 0 | 2,50 s | 6 archivos, **37/37 pruebas aprobadas**, 0 fallos, 0 omitidas | `evidencias/logs/03-test.log` |
| `npm run build` | 0 | 6,3 s | Vite 5.4.21, 2.278 módulos, bundle generado | `evidencias/logs/04-build.log` |

Las 37 pruebas existentes cubren utilidades (`fare`, `flow`, `format`, `geo`, `id`, `offers`, `trips`, `notifications`), no componentes ni flujos de interfaz. La suite es rápida y estable; su limitación es la cobertura (sección 11.3).

La instalación reportó 8 vulnerabilidades en dependencias de desarrollo. No se aplicó `npm audit fix` para no alterar el estado auditado; el detalle está en `evidencias/logs/08-npm-audit.log`.

---

## 19. Pruebas funcionales

Se ejecutó una suite propia de 25 casos con Playwright 1.65.2 sobre el build de producción en Chrome headless, a 1440×900, con datos simulados y un servidor local levantado y cerrado por el propio script.

**Resumen:** 25 casos ejecutados, **22 aprobados (88,0 %)**, **3 fallidos (12,0 %)**, 0 bloqueados, 0 errores de página, 27.515 ms de tiempo acumulado de automatización. El detalle completo está en `CASOS_DE_PRUEBA.csv` y `evidencias/logs/resultados_funcionales.json`; las capturas en `evidencias/capturas/cp*.png`.

| Grupo | Casos | Resultado |
| --- | --- | --- |
| Validación de formulario | CP-02, CP-03, CP-04 | Aprobados: bloqueo, mensaje inline y foco en el campo |
| Tarifa | CP-05, CP-06, CP-07 | **Fallidos**: corrección silenciosa (F-01) |
| Flujo principal | CP-01, CP-08–CP-16 | Aprobados: publicación, ofertas, rechazo, cambio de tarifa, aceptación, cancelación, finalización, historial y persistencia |
| Administración | CP-17–CP-20 | Aprobados: listado, filtros, incidencias y resolución |
| Teclado y recuperación | CP-21–CP-23 | Aprobados: Escape, foco del diálogo, mapa offline y localStorage corrupto |
| Responsive y transición inválida | CP-24, CP-25 | Aprobados: 10/10 combinaciones sin overflow; redirección de rutas inválidas |

**Fallos confirmados:**

- **CP-05:** tarifa `-10` → se publica `S/ 5,00` sin error.
- **CP-06:** tarifa `9999` → se publica `S/ 200,00` sin error.
- **CP-07:** tarifa `abc` → se restaura `16,20` sin mensaje.

No son defectos del script: la inspección de `FareStepper.commit` confirma que el valor se ajusta o revierte antes de validar. Los tres casos evidencian el mismo hallazgo F-01.

**Casos relevantes aprobados:**

- CP-09: se revelan 2 ofertas; CP-12: aceptación con un solo conductor; CP-14: viaje completado.
- CP-16: recarga y persistencia correctas; CP-18: filtro de 42 a 7 resultados conservando la URL.
- CP-19/20: incidencia creada y resuelta; CP-21: Escape cierra el diálogo y devuelve el foco.
- CP-22: sin red, el mapa muestra el fallback; CP-23: JSON corrupto se descarta y la app sigue operativa.
- CP-25: `/app/viaje` y `/app/ofertas` sin flujo redirigen a `/app`.

---

## 20. Resultados cuantitativos

| Categoría | Métrica | Valor | Evidencia |
| --- | --- | --- | --- |
| Estructura | Archivos de producción / prueba | 59 / 6 | `metricas_codigo.json` |
| Estructura | Líneas totales / efectivas | 8.362 / 7.644 | `metricas_codigo.json` |
| Estructura | Componentes / funciones / interfaces | 53 / 508 / 41 | `metricas_codigo.json` |
| Estructura | Rutas / módulos / dependencias | 13 / 11 / 21 | `metricas_codigo.json` |
| Complejidad | Promedio / máxima | 2,10 / 38 | `metricas_codigo.json` |
| Complejidad | Funciones > 10 / > 15 | 11 / 6 | `metricas_codigo.json` |
| Duplicación | Líneas duplicadas | 0,79 % (95/12.042) | `jscpd/resumen.json` |
| Acoplamiento | Ciclos de imports | 0 en 59 nodos y 239 aristas | `import_graph.json` |
| Cobertura | Líneas / funciones / ramas | 6,93 % / 35,29 % / 61,48 % | `coverage-summary.json` |
| Pruebas | Existentes aprobadas | 37/37 en 6 archivos | `03-test.log` |
| Pruebas | Funcionales aprobadas | 22/25 (88,0 %) | `resultados_funcionales.json` |
| Accesibilidad | Violaciones axe / estados limpios | 4 en 13 (9 limpios) | `resumen_axe.json` |
| Accesibilidad | Contraste real conforme | 26/29 (89,7 %) | `contraste.csv` |
| Accesibilidad | Objetivos táctiles ≥ 24 px | 37/41 (90,2 %) | `objetivos_tactiles.json` |
| Responsive | Combinaciones sin overflow | 25/25 (100 %) | `responsive.json` |
| Rendimiento | Lighthouse móvil: perf/a11y/BP/SEO | 96 / 96 / 96 / 92 | `resumen_lighthouse.json` |
| Rendimiento | Lighthouse escritorio: perf/a11y/BP/SEO | 100 / 100 / 100 / 92 | `resumen_lighthouse.json` |
| Rendimiento | LCP móvil / escritorio | 2.756 ms / 792 ms | `resumen_lighthouse.json` |
| Rendimiento | TBT móvil / escritorio | 37 ms / 0 ms | `resumen_lighthouse.json` |
| Rendimiento | CLS móvil / escritorio | 0 / 0 | `resumen_lighthouse.json` |
| Bundle | Total sin comprimir / gzip | 966,02 kB / 269,63 kB | `04-build.log` |
| HCI | Criterios heurísticos: cumple / parcial / no cumple | 9 / 10 / 1 | `EVALUACION_HEURISTICA.csv` |
| Hallazgos | Confirmados / preventivos | 14 / 3 | `HALLAZGOS.csv` |

Los gráficos que representan estos resultados están en `graficos/` (12 SVG): heurísticas, severidad, pruebas, contraste, complejidad, líneas, cobertura, Lighthouse, matriz de atributos, accesibilidad, responsive y bundle.

**Lighthouse: valores individuales y mediana (móvil).**

| Ejecución | Perf | A11y | BP | SEO |
| --- | --- | --- | --- | --- |
| 1 | 96 | 96 | 96 | 92 |
| 2 | 95 | 96 | 96 | 92 |
| 3 | 96 | 96 | 96 | 92 |
| Mediana | 96 | 96 | 96 | 92 |

Las tres ejecuciones son estables (±1 punto). El LCP móvil de 2.756 ms supera por poco el umbral «bueno» de 2.500 ms; el TBT y el CLS son buenos. En escritorio todas las puntuaciones son 100 salvo SEO (92) por `robots.txt`.

---

## 21. Análisis de resultados

**Fortalezas.**

1. **Comprensión del dominio:** el flujo del pasajero es lineal y reconocible; las etapas, la moneda y las ubicaciones son coherentes con el contexto.
2. **Retroalimentación:** temporizadores, revelación progresiva, badges, toasts y mensajes inline cubren las acciones críticas.
3. **Persistencia robusta:** recarga, corrupción de `localStorage`, mapa sin conexión y transiciones inválidas de ruta se recuperan sin errores de página.
4. **Administración funcional:** filtros combinables, URL persistente, paginación, detalle y gestión de incidencias.
5. **Base estructural ordenada:** 11 módulos, 0 ciclos, 41 interfaces, componentes UI reutilizados y build reproducible.
6. **Rendimiento aceptable:** 96/100 móvil y 100/100 escritorio en rendimiento; CLS 0.

**Debilidades.**

1. **Validación silenciosa de tarifa:** es el defecto de mayor impacto porque afecta una decisión económica y la confianza en el sistema.
2. **Accesibilidad incompleta:** etiqueta crítica ausente, nombres de navegación móvil vacíos, contraste insuficiente en ayudas y estrellas, foco SPA no gestionado y objetivos táctiles pequeños.
3. **Cobertura de pruebas muy baja:** 6,93 % de líneas y 0 % en páginas, contexto y componentes; las regresiones de UI no se detectan.
4. **Concentración en `AppContext`:** 825 líneas y 17 callbacks dificultan el cambio y las pruebas.
5. **Complejidad en páginas:** seis funciones superan 15; `TripPage` llega a 38.
6. **Deriva de tokens:** colores hex en gráficos, SVG y Leaflet.
7. **Peso del bundle:** `chart-vendor` (413,55 kB) se carga en `/app` aunque no se use allí.

**Relación con ISO/IEC 25010:2023 (uso complementario, no certificación).** Las fortalezas se alinean con adecuación funcional y fiabilidad; las brechas se concentran en usabilidad (accesibilidad, prevención de errores), mantenibilidad (cohesión, testabilidad) y eficiencia de desempeño (peso del bundle). El proyecto **no está certificado** bajo esta norma; la referencia es conceptual.

**Amenazas a la validez.** Un solo navegador y equipo; datos simulados; ausencia de usuarios; entorno local en lugar de Vercel; herramientas automáticas que no equivalen a revisión manual. Estas amenazas se detallan en la sección 24 y en `LIMITACIONES.md`.

---

## 22. Hallazgos técnicos

Se registraron **17 hallazgos**: 14 confirmados y 3 preventivos. La tabla completa —descripción, evidencia, archivo, línea, impacto, probabilidad, prioridad, recomendación y criterio de aceptación— está en `HALLAZGOS.csv`.

| ID | Título | Categoría | Severidad | Prioridad | Tipo |
| --- | --- | --- | --- | --- | --- |
| F-01 | Corrección silenciosa de tarifas fuera de rango | HCI / Prevención de errores | Alta | P1 | Confirmado |
| F-02 | Campo de ajuste de tarifa sin nombre accesible | Accesibilidad | **Crítica** | P1 | Confirmado |
| F-03 | Enlaces de navegación sin nombre accesible en móvil | Accesibilidad | Alta | P1 | Confirmado |
| F-04 | Contraste insuficiente en placeholder y estrellas | Accesibilidad / Contraste | Media | P2 | Confirmado |
| F-05 | Marcador del mapa con objetivo táctil insuficiente | Accesibilidad / Objetivos táctiles | Baja | P3 | Confirmado |
| F-06 | El foco no se restablece tras la navegación SPA | Accesibilidad / Foco | Media | P2 | Confirmado |
| F-07 | Salto de jerarquía de encabezados en ofertas | Accesibilidad / Semántica | Baja | P3 | Confirmado |
| F-08 | Contenido enfocable dentro de `aria-hidden` | Accesibilidad / ARIA | Media | P2 | Confirmado |
| F-09 | Nombre accesible de la marca no contiene el texto visible | Accesibilidad / WCAG 2.5.3 | Baja | P3 | Confirmado |
| F-10 | `AppContext` concentra demasiadas responsabilidades | Diseño / Cohesión | Media | P2 | Confirmado |
| F-11 | Complejidad ciclomática elevada en páginas | Diseño / Mantenibilidad | Media | P2 | Confirmado |
| F-12 | Cobertura de pruebas insuficiente en UI y contexto | Diseño / Testabilidad | Alta | P1 | Confirmado |
| F-13 | Peso del bundle y JavaScript sin usar en `/app` | Rendimiento | Media | P2 | Confirmado |
| F-14 | Precondiciones de estado delegadas a la interfaz | Diseño / Integridad | Media | P2 | Preventivo |
| F-15 | Validación de dominio incompleta en `publishRequest` | Diseño / Reglas de negocio | Media | P2 | Preventivo |
| F-16 | Ausencia de barrera global de errores de renderizado | Diseño / Recuperación | Baja | P3 | Preventivo |
| F-17 | `robots.txt` inválido en el build publicado | Rendimiento / SEO | Baja | P3 | Confirmado |

**Detalle de los hallazgos P1.**

- **F-01 — Corrección silenciosa de tarifas.** `FareStepper.commit` convierte valores fuera de rango o no numéricos sin informar. Evidencia: CP-05, CP-06 y CP-07. Impacto económico y de confianza; probabilidad alta ante cualquier entrada inválida. Criterio de aceptación: toda tarifa fuera de `[5, 200]` o no numérica muestra error inline, conserva el valor y bloquea la publicación.
- **F-02 — Tarifa sin nombre accesible.** `#offer-fare` carece de etiqueta; axe-core lo reporta como `label` crítica. Criterio: axe sin la regla `label` y el campo anuncia «Tarifa ofrecida».
- **F-03 — Navegación móvil sin nombre.** Las etiquetas se ocultan con `hidden md:inline` y los iconos son `aria-hidden`; Lighthouse reporta `link-name` en tres enlaces. Criterio: Lighthouse sin `link-name` y cada enlace anuncia su destino.
- **F-12 — Cobertura insuficiente.** 6,93 % de líneas y 0 % en páginas/contexto/componentes. Criterio: ≥ 70 % global y ≥ 60 % en `context` y `pages`.

---

## 23. Propuestas de mejora

No se implementó ninguna propuesta; el objetivo de la auditoría es evaluar, no corregir.

| Prioridad | Hallazgo | Acción recomendada | Esfuerzo | Impacto |
| --- | --- | --- | --- | --- |
| P1 | F-01 | Validar rango y formato en dominio y UI; mensaje inline, `aria-live` y bloqueo de publicación | Medio | Alto |
| P1 | F-02 | Asociar `label` visible/`sr-only` y `aria-describedby` con rango y tarifa sugerida | Bajo | Alto |
| P1 | F-03 | Añadir `aria-label` o texto `sr-only` a los enlaces de navegación móvil | Bajo | Alto |
| P1 | F-12 | Pruebas de `AppContext`, flujo completo y componentes críticos; umbrales en CI | Alto | Alto |
| P2 | F-04 | Placeholder con `muted` completo o `ink/70`; estrellas con verde/contorno ≥ 3:1 | Bajo | Medio |
| P2 | F-06 | Mover el foco al `h1`/`main` en cada cambio de ruta y anunciar el título | Bajo | Medio |
| P2 | F-08 | `tabIndex=-1`/`focusable=false` en SVG o resumen textual sin `aria-hidden` | Bajo | Medio |
| P2 | F-10 | Extraer `useFlow`, `useTrips`, `useDrivers`, `useIncidents`, `useSettings` | Alto | Alto |
| P2 | F-11 | Extraer subcomponentes y funciones puras en `TripPage`, `TripsPage` y `MapView` | Medio | Medio |
| P2 | F-13 | Carga diferida de Recharts solo en administración; separar vendor de gráficos | Medio | Medio |
| P2 | F-14 | Guardas de estado en todas las acciones y resultado explícito de transición | Medio | Medio |
| P2 | F-15 | Centralizar RF-01 a RF-04 en una función de dominio pura y probada | Bajo | Medio |
| P3 | F-05 | Área táctil ≥ 44 px o marcadores no interactivos | Bajo | Bajo |
| P3 | F-07 | `h2` de sección o cambiar las tarjetas a `h2` | Bajo | Bajo |
| P3 | F-09 | Incluir el texto visible completo en el `aria-label` | Bajo | Bajo |
| P3 | F-16 | `ErrorBoundary` con mensaje, registro y reinicio del demo | Bajo | Bajo |
| P3 | F-17 | Añadir `public/robots.txt` o excluir la regla si el sitio es privado | Bajo | Bajo |

**Secuencia sugerida.** (1) Corregir F-01, F-02 y F-03; (2) añadir pruebas de regresión que cubran esos casos y eleven la cobertura; (3) abordar foco, ARIA y contraste; (4) refactorizar `AppContext` y las páginas complejas; (5) optimizar el bundle; (6) cerrar brechas menores.

---

## 24. Limitaciones

Las limitaciones completas están en `LIMITACIONES.md`. Resumen:

1. **Sin participantes humanos:** satisfacción, memorabilidad, aprendizaje, eficiencia real y carga cognitiva no se midieron. Las pruebas automatizadas no los sustituyen.
2. **Un solo navegador y equipo:** Chrome headless en Windows; no se probaron Safari, Firefox, dispositivos iOS/Android ni lectores de pantalla reales.
3. **Entorno local:** el build se sirvió en `127.0.0.1:4173`; no se auditó Vercel ni condiciones reales de red/CDN.
4. **Cobertura de herramientas:** axe-core 4.10.2 y Lighthouse 13.7.0 detectan solo barreras automatizables; no certifican accesibilidad. El campo `engine` de axe quedó vacío.
5. **Sin model checking:** el análisis formal es por inspección y ejecución de casos; no es una verificación matemática exhaustiva.
6. **Sin pruebas de concurrencia:** no se evaluaron múltiples pestañas, carreras de temporizadores ni sincronización entre sesiones.
7. **Sin zoom 200 % ni orientación horizontal:** pendientes de la evaluación responsiva.
8. **Datos simulados:** los volúmenes (42 viajes, 8 conductores) no representan producción.
9. **Complejidad y cohesión:** la complejidad es una fórmula propia reproducible; no se calculó LCOM formal.
10. **ZIP y rutas:** las rutas de evidencia son relativas a `auditoria-semana15/`; los archivos se conservaron sin comprimir dentro del ZIP.

---

## 25. Conclusiones

1. **El flujo principal funciona.** 22 de 25 casos funcionales aprobaron, incluyendo publicación, ofertas, aceptación, cancelación, finalización, historial, persistencia, administración y recuperación. No se observaron errores de página.
2. **La calidad de interacción es buena en lo visual y en la retroalimentación, pero falla en la prevención de errores.** La corrección silenciosa de la tarifa es el hallazgo más grave desde la perspectiva HCI y debe corregirse antes de cualquier evaluación con usuarios.
3. **La accesibilidad está por debajo de AA en puntos concretos.** Cuatro violaciones automatizadas, tres fallos de contraste y objetivos táctiles pequeños; la etiqueta ausente de la tarifa es crítica.
4. **La estructura es ordenada, pero con deuda de cohesión y pruebas.** Cero ciclos y buena reutilización conviven con un `AppContext` de 825 líneas y una cobertura de líneas de 6,93 %.
5. **El rendimiento es adecuado.** 96/100 móvil y 100/100 escritorio; el LCP móvil (2.756 ms) roza el umbral y el chunk de gráficos se carga innecesariamente en `/app`.
6. **El sistema es responsivo y tolerante a fallos de persistencia y red.** 25/25 combinaciones sin desbordamiento y recuperación correcta ante `localStorage` corrupto y mapa offline.
7. **El modelo formal es consistente en lo esencial, con guardas incompletas.** Las transiciones principales están protegidas; las acciones de oferta y búsqueda dependen de la UI.
8. **La auditoría es reproducible y honesta.** Cada cifra tiene evidencia; lo no medido se declara como pendiente. No se modificó el software ni se publicaron cambios.

**Valoración global.** InDrive-DM es un prototipo académico sólido en concepto y presentación, con un flujo comprensible y una base estructural ordenada. Su estado de calidad no es aún el de un producto listo para usuarios reales: requiere corregir la validación de tarifa, cerrar brechas de accesibilidad y aumentar la cobertura de pruebas antes de avanzar a una validación con usuarios.

---

## 26. Referencias bibliográficas

1. Nielsen, J. (1994). *Usability Engineering*. Morgan Kaufmann.
2. Nielsen, J. (2020). *10 Usability Heuristics for User Interface Design*. Nielsen Norman Group. https://www.nngroup.com/articles/ten-usability-heuristics/
3. W3C (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/
4. W3C (2024). *Accessible Rich Internet Applications (WAI-ARIA) 1.2*. https://www.w3.org/TR/wai-aria-1.2/
5. ISO/IEC (2023). *ISO/IEC 25010:2023 — Systems and software Quality Requirements and Evaluation (SQuaRE): Product quality model*.
6. ISO (2018). *ISO 9241-11:2018 — Ergonomics of human-system interaction: Usability definitions and concepts*.
7. McCabe, T. J. (1976). «A Complexity Measure». *IEEE Transactions on Software Engineering*, 2(4), 308–320.
8. Google (2025). *Lighthouse documentation*. https://developer.chrome.com/docs/lighthouse/
9. Deque Systems (2025). *axe-core: Accessibility engine for automated Web UI testing*. https://github.com/dequelabs/axe-core
10. Microsoft (2025). *Playwright documentation*. https://playwright.dev/
11. Vitest (2025). *Vitest documentation*. https://vitest.dev/
12. TypeScript (2025). *TypeScript Compiler API*. https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API
13. jscpd (2025). *Copy/paste detector for programming source code*. https://github.com/kucherenko/jscpd
14. Vite (2025). *Vite documentation*. https://vite.dev/
15. OpenStreetMap (2025). *OpenStreetMap tile usage policy*. https://operations.osmfoundation.org/policies/tiles/
16. Project OSRM (2025). *OSRM API documentation*. https://project-osrm.org/docs/v5.24.0/api/
17. MDN Web Docs (2025). *Window.localStorage and Window.sessionStorage*. https://developer.mozilla.org/docs/Web/API/Window/localStorage
18. React (2025). *React documentation*. https://react.dev/

---

### Anexo A. Índice de evidencias

| Evidencia | Contenido |
| --- | --- |
| `evidencias/logs/01-npm-ci.log` a `08-npm-audit.log` | Instalación, typecheck, pruebas, build, cobertura, jscpd y auditoría de dependencias |
| `evidencias/logs/metricas_codigo.json` | Métricas estructurales y funciones más complejas |
| `evidencias/logs/import_graph.json` | Grafo de imports, fan-in/fan-out y ciclos |
| `evidencias/logs/resultados_funcionales.json` | 25 casos funcionales con estado, tiempo y nota |
| `evidencias/logs/responsive.json` | Matriz de 25 combinaciones ruta-resolución |
| `evidencias/logs/contraste.csv` | 31 pares de contraste |
| `evidencias/accesibilidad/` | Resumen axe, JSON por estado y objetivos táctiles |
| `evidencias/lighthouse/` | Seis informes y resúmenes móvil/escritorio |
| `evidencias/cobertura/` | Cobertura total y por archivo |
| `evidencias/capturas/` | Capturas de CP y de las 25 combinaciones responsivas |
| `diagramas/` | Arquitectura, estados y metodología HCI en Mermaid |
| `graficos/` | 12 gráficos SVG basados en los datos anteriores |

### Anexo B. Reproducibilidad

Los comandos exactos, versiones, rutas y decisiones de instalación están en `COMANDOS_EJECUTADOS.md`. Los scripts de auditoría están en `scripts/` y pueden ejecutarse de nuevo sobre el mismo commit. Las herramientas de medición se instalaron con `--no-save --no-package-lock` para no alterar los manifiestos del proyecto.

---

*Fin del informe.*
