# Comandos ejecutados

Registro de los comandos que produjeron las evidencias. Todos se ejecutaron en `E:\Github\UC\InDrive-DM` sobre el commit `d7058806b867a070fdaa886fe6f38141321ac478` (rama `main`), con Node v24.11.1 y npm 11.14.1.

> No se modificó `package.json`, `package-lock.json`, el código de producción, los datos ni las pruebas. Las herramientas de medición se instalaron con `--no-save --no-package-lock`.

## 1. Inspección inicial

| Comando | Resultado |
| --- | --- |
| `git rev-parse --abbrev-ref HEAD` | `main` |
| `git log -1 --format="%H%n%an%n%ad"` | `d7058806b867a070fdaa886fe6f38141321ac478`, Smith Corvacho Alvarez, 2026-12-04 10:30:19 −05:00 |
| `node -v` | `v24.11.1` |
| `npm -v` | `11.14.1` |
| `dir src /s /b` (inspección) | 59 archivos de producción y 6 de prueba |

## 2. Instalación y verificación del proyecto

| # | Comando | Inicio | Duración | Salida | Evidencia |
| --- | --- | --- | --- | --- | --- |
| 1 | `npm ci` | 2026-12-07T21:56:28Z | 7.796 ms | 0 | `evidencias/logs/01-npm-ci.log` |
| 2 | `npm run typecheck` | 2026-12-07T21:56:59Z | 3,1 s | 0 | `evidencias/logs/02-typecheck.log` |
| 3 | `npm test` | 2026-12-07T21:56:59Z | 2,50 s | 0 | `evidencias/logs/03-test.log` |
| 4 | `npm run build` | 2026-12-07T21:56:43Z | 6.297 ms | 0 | `evidencias/logs/04-build.log` |

**Resultados:** 285 paquetes instalados; 37/37 pruebas en 6 archivos; build de 2.278 módulos con Vite 5.4.21; 8 vulnerabilidades reportadas por npm (4 moderadas, 2 altas, 2 críticas).

## 3. Instalación de herramientas de medición

| Comando | Duración | Salida | Evidencia |
| --- | --- | --- | --- |
| `npm install --no-save --no-package-lock @vitest/coverage-v8@2.1.9 playwright@1.65.2 axe-core@4.10.2` | 22.681 ms | 0 | `evidencias/logs/05-install-audit-tools.log` |
| Instalación de Lighthouse 13.7.0 con `--no-save` (log sin cabecera de comando) | ≈35 s | 0 | `evidencias/logs/09-install-lighthouse.log` |

> Las herramientas quedaron en `node_modules` sin declararse en los manifiestos. Para reproducir la auditoría deben reinstalarse; el log 09 muestra que la instalación de Lighthouse ajustó paquetes, por lo que conviene instalar Playwright, axe-core, coverage y Lighthouse en una sola operación.

## 4. Cobertura, duplicación y auditoría de dependencias

| Comando | Duración | Salida | Evidencia |
| --- | --- | --- | --- |
| `npx vitest run --config auditoria-semana15/scripts/vitest.coverage.config.ts --coverage` | 4.661 ms | 0 | `evidencias/logs/06-coverage.log` |
| `npx --yes jscpd@4.0.5 src --reporters json --output auditoria-semana15/evidencias/logs/jscpd --ignore **/*.test.ts,**/test/** --min-lines 5 --min-tokens 50 --silent` | 8.117 ms | 0 | `evidencias/logs/07-jscpd.log` |
| `npm audit --json` | 1.609 ms | 1 | `evidencias/logs/08-npm-audit.log` |

**Resultados:** cobertura de líneas 6,93 % (438/6.313); 8 clones y 95 líneas duplicadas (0,79 %); 8 vulnerabilidades, ninguna corregida para preservar el estado auditado.

## 5. Métricas estáticas propias

| Comando | Propósito | Salida | Evidencia |
| --- | --- | --- | --- |
| `node auditoria-semana15/scripts/metrics.mjs` | Tamaño, funciones, interfaces, complejidad y archivos principales mediante AST de TypeScript 5.6.3 | JSON por consola | `evidencias/logs/metricas_codigo.json` |
| `node auditoria-semana15/scripts/import-graph.mjs` | Grafo de imports, fan-in/fan-out y ciclos | JSON por consola | `evidencias/logs/import_graph.json` |
| `node auditoria-semana15/scripts/summarize-jscpd.mjs` | Resumen legible de jscpd | JSON | `evidencias/logs/jscpd/resumen.json` |
| `node auditoria-semana15/scripts/contrast.mjs` | Cálculo WCAG de los pares de color | CSV/JSON | `evidencias/logs/contraste.csv`, `contraste.json` |

**Resultados:** 59 archivos, 8.362 líneas totales, 508 funciones, 53 componentes, complejidad media 2,10 y máxima 38; 239 imports y 0 ciclos; 31 pares de contraste (29 reales, 3 fallos).

## 6. Pruebas de navegador

Cada script levanta su propio servidor `vite preview` en `127.0.0.1:4173`, ejecuta Chrome headless y lo cierra al terminar.

| Comando | Casos | Duración | Salida | Evidencia |
| --- | --- | --- | --- | --- |
| `node auditoria-semana15/scripts/browser-functional.mjs` | 25 casos funcionales, CP-01 a CP-25 | 27.515 ms acumulados | 0 | `evidencias/logs/resultados_funcionales.json`; `evidencias/capturas/cp*.png` |
| `node auditoria-semana15/scripts/browser-a11y-responsive.mjs` | 13 estados axe + 25 combinaciones responsive + objetivos táctiles | ≈2 min | 0 | `evidencias/accesibilidad/`, `evidencias/logs/a11y_responsive_resumen.json`, `evidencias/logs/responsive.json` |
| `node auditoria-semana15/scripts/lighthouse-audit.mjs` | 3 ejecuciones móvil + 3 escritorio en `/app` | ≈3 min | 0 | `evidencias/lighthouse/lighthouse_*_run*.json`, `resumen_lighthouse.json` |

**Resultados:** 22/25 casos aprobados (3 fallos por tarifa); 4 violaciones axe en 13 estados; 25/25 combinaciones sin overflow; Lighthouse móvil 96/96/96/92 y escritorio 100/100/100/92.

## 7. Generación de entregables

| Comando | Propósito | Salida |
| --- | --- | --- |
| `node auditoria-semana15/scripts/generate-deliverables.mjs` | Genera los 6 CSV, `RESULTADOS.json`, 12 SVG y el resumen de cobertura | 0 |

El script lee exclusivamente las evidencias JSON/CSV y los datos de evaluación de `data-evaluations.mjs`; no consulta el código en tiempo de generación salvo las rutas citadas.

## 8. Empaquetado

| Comando | Propósito |
| --- | --- |
| `tar -a -c -f InDrive-DM-Auditoria-S15.zip auditoria-semana15` | Crea el ZIP con la carpeta completa usando `tar.exe` (libarchive) de Windows |
| `tar -xf InDrive-DM-Auditoria-S15.zip -C C:\Users\USUARIO\AppData\Local\Temp\zipcheck` | Extrae el ZIP para comprobar que abre correctamente |
| `node auditoria-semana15/scripts/_tmp-zipverify.mjs` (temporal) | Verifica los 14 archivos obligatorios, el parseo de `RESULTADOS.json` y los 12 SVG extraídos |

**Resultado:** ZIP de 14.174.569 bytes con 231 archivos; los 14 entregables obligatorios están presentes, `RESULTADOS.json` parsea y los 12 gráficos se extraen sin error.

## 9. Reproducción mínima

```bash
# 1. Dependencias del proyecto
npm ci

# 2. Verificación base
npm run typecheck
npm test
npm run build

# 3. Herramientas de medición (sin modificar manifiestos)
npm install --no-save --no-package-lock @vitest/coverage-v8@2.1.9 playwright@1.65.2 axe-core@4.10.2 lighthouse@13.7.0

# 4. Evidencias
npx vitest run --config auditoria-semana15/scripts/vitest.coverage.config.ts --coverage
node auditoria-semana15/scripts/metrics.mjs
node auditoria-semana15/scripts/import-graph.mjs
node auditoria-semana15/scripts/contrast.mjs
node auditoria-semana15/scripts/browser-functional.mjs
node auditoria-semana15/scripts/browser-a11y-responsive.mjs
node auditoria-semana15/scripts/lighthouse-audit.mjs

# 5. Entregables
node auditoria-semana15/scripts/generate-deliverables.mjs
```

## 10. Notas de ejecución

- El comando `dir` y las rutas usan separadores de Windows; los scripts Node normalizan las rutas internamente.
- Las pruebas de navegador requieren Chrome instalado en `C:/Program Files/Google/Chrome/Application/chrome.exe`.
- `vite preview` debe enlazarse a `127.0.0.1`; sin `--host 127.0.0.1` el servidor puede escuchar solo en IPv6 y Playwright falla con `fetch failed`.
- Los logs oficiales incluyen cabecera con comando, fecha, duración y código de salida; se generaron con el envoltorio `scripts/run-and-log.mjs`.
- Las cifras de tiempo son del equipo de auditoría y no representan el rendimiento del despliegue público.
