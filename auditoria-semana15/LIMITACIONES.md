# Limitaciones de la auditoría

Este documento registra las actividades que no pudieron ejecutarse, las herramientas no disponibles y los sesgos que afectan la interpretación de los resultados. La auditoría no oculta ni sustituye estas limitaciones con inferencias.

## 1. Limitaciones por ausencia de usuarios

| Actividad | Estado | Motivo | Consecuencia |
| --- | --- | --- | --- |
| Prueba de usabilidad moderada | No ejecutada | No se dispone de participantes | No hay tiempos, tasas de error ni dificultades reales de personas |
| Satisfacción (SUS, UMUX-Lite) | No medida | Requiere encuesta a usuarios | AU-04 queda pendiente |
| Facilidad de aprendizaje | No medida | Requiere usuarios nuevos observados | AU-05 queda pendiente |
| Memorabilidad | No medida | Requiere sesión diferida | AU-03 queda pendiente |
| Carga cognitiva percibida | No evaluada | Requiere usuarios y técnica específica | AU-13 solo tiene inspección cualitativa |
| Eficiencia humana | No medida | Los tiempos de Playwright son de máquina | MU-02 no puede compararse con la meta de 20 s |

> Los 486 ms de CP-01 y los 27.515 ms acumulados son tiempos de automatización; **no representan el tiempo que tarda una persona**.

## 2. Limitaciones de entorno

- **Un solo navegador:** Chrome headless (Playwright 1.65.2) en Windows. No se probaron Firefox, Safari, WebKit, Chrome móvil ni navegadores integrados.
- **Un solo equipo:** las mediciones de Lighthouse y de tiempos están influidas por el hardware local.
- **Sin dispositivos físicos:** no se evaluaron pantallas táctiles reales, tablets plegables, orientación horizontal ni notch/áreas seguras.
- **Servidor local:** el build se sirvió con `vite preview` en `127.0.0.1:4173`. No se auditó el despliegue de Vercel, su CDN, sus cabeceras ni su red.
- **Datos simulados:** 42 viajes, 8 conductores y datos semilla; los volúmenes no representan producción.
- **Sin autenticación real:** el panel usa una sesión simulada; no se evaluaron permisos, roles ni seguridad.

## 3. Limitaciones de las herramientas

### 3.1 axe-core 4.10.2

- Detecta solo barreras automatizables; no cubre orden de lectura, calidad de textos alternativos, comprensión ni flujos completos con lectores de pantalla.
- El campo `engine` del resumen quedó vacío, aunque la versión del paquete es 4.10.2. Es un defecto menor del script de recolección, no del motor.
- Los resultados `incomplete` (por ejemplo, 7 en inicio y 16 en `/admin`) no se revisaron manualmente en su totalidad.
- No se ejecutó axe en modo `wcag2aaa` ni con reglas experimentales.

### 3.2 Lighthouse 13.7.0

- Se ejecutó solo sobre `/app`, no sobre todas las rutas.
- Las condiciones de red y CPU son simuladas por Lighthouse; no equivalen a una red móvil real.
- Los valores son medianas de 3 ejecuciones locales; la variabilidad fue de ±1 punto.
- La puntuación de accesibilidad de Lighthouse no sustituye una auditoría WCAG completa.
- No se midió INP (Interaction to Next Paint) con interacciones reales.

### 3.3 Playwright 1.65.2

- Los 25 casos son una suite propia basada en la guía; no cubren todos los caminos posibles.
- Las aserciones verifican texto, estado y persistencia, no percepciones visuales.
- No se ejecutaron pruebas visuales por comparación de imágenes (solo capturas de evidencia).
- No se probaron condiciones de red lentas ni reconexión durante una acción.

### 3.4 Cobertura (Vitest 2.1.9 + @vitest/coverage-v8 2.1.9)

- La cobertura mide líneas, sentencias, funciones y ramas ejecutadas; no mide la calidad de las aserciones.
- La configuración se aisló en `scripts/vitest.coverage.config.ts` para incluir todos los archivos `src/**/*.{ts,tsx}`; por eso los archivos no probados aparecen con 0 %.
- No se generó cobertura de ramas por componente ni cobertura de integración.
- No se fijaron umbrales de fallo en CI.

### 3.5 Métricas propias (metrics.mjs, import-graph.mjs)

- La complejidad ciclomática usa una fórmula propia documentada; no proviene de una herramienta certificada.
- No se calculó LCOM (falta de medición formal de cohesión); la evaluación de cohesión es cualitativa.
- El análisis de imports es estático: no refleja dependencias en tiempo de ejecución ni carga dinámica.
- La partición de líneas clasifica como blancas las líneas vacías dentro de literales de plantilla para que la suma cuadre.
- El fan-in/fan-out cuenta importaciones de archivos, no de símbolos.

### 3.6 jscpd 4.0.5

- Se ejecutó con `--min-lines 5 --min-tokens 50`; cambios en esos umbrales alteran el porcentaje.
- Solo detecta duplicación textual, no duplicación semántica.
- El denominador incluye archivos y formatos del directorio `src` según la configuración de la herramienta.

### 3.7 Contraste

- Los cálculos usan los colores CSS; cuando hay opacidades se compone el color con el fondo, lo que puede diferir del render final en casos límite.
- Los pares deshabilitados e iconos decorativos se documentaron como teóricos/excepción y no se cuentan como fallos reales.
- No se midió contraste en imágenes, mapas ni contenido generado por Leaflet/Recharts fuera de los pares evaluados.
- No se verificó con herramientas del sistema operativo ni con modos de alto contraste de Windows.

## 4. Limitaciones del análisis formal

- **No se realizó model checking** ni verificación matemática exhaustiva. El análisis de estados, guardas e invariantes proviene de inspección del código y de la ejecución de casos.
- No se modelaron todos los interleavings de temporizadores ni condiciones de carrera.
- No se probaron múltiples pestañas, sesiones simultáneas ni sincronización entre `localStorage` y `sessionStorage`.
- Las transiciones «prohibidas» se evaluaron por inspección de la UI; una llamada programática podría sortearlas.

## 5. Limitaciones de accesibilidad no cubiertas

- Lectores de pantalla reales (NVDA, JAWS, VoiceOver, TalkBack).
- Navegación por voz y control por conmutador.
- Zoom 200 % y 400 %, reflow a 320 px y texto espaciado.
- Modo de alto contraste y preferencias del sistema.
- Subtítulos, audiodescripción y contenido multimedia (la app no tiene video).
- Pruebas con personas con discapacidad.

## 6. Limitaciones del alcance

- No se evaluó seguridad, privacidad, autenticación, autorización ni protección de datos.
- No se evaluó el backend porque no existe; la persistencia es local.
- No se evaluaron los servicios externos OSM/OSRM más allá de su fallback.
- No se auditaron dependencias en profundidad; `npm audit` reportó 8 vulnerabilidades y no se corrigieron para no modificar el estado auditado.
- No se generó versión Word/PDF; la guía indica que el informe definitivo se elaborará después.

## 7. Decisiones que afectan la reproducibilidad

1. **Instalaciones sin guardar:** las herramientas de medición se instalaron con `npm install --no-save --no-package-lock`, por lo que `package.json` y `package-lock.json` no cambiaron. Para repetir las pruebas deben reinstalarse.
2. **Servidor propio:** cada script de Playwright levanta y cierra su propio `vite preview` en `127.0.0.1:4173`.
3. **Build de producción:** las pruebas se ejecutan contra `dist/`, no contra el servidor de desarrollo.
4. **Datos limpios:** cada caso parte de un contexto de navegador nuevo o restablece el almacenamiento para evitar contaminación entre pruebas.
5. **Rutas relativas:** las evidencias se referencian desde `auditoria-semana15/`; mover archivos fuera de esa carpeta rompe los enlaces del informe.

## 8. Consecuencia para la lectura de resultados

Los resultados son **válidos para el commit y el entorno evaluados**, y permiten comparar antes/después de una corrección. No deben presentarse como certificación de accesibilidad, como medición de usabilidad con usuarios ni como rendimiento del despliegue público. Las cifras pendientes se identifican como tales en el informe y en los CSV.
