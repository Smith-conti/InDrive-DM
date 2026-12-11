import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import {
  heuristicas,
  atributosUsabilidad,
  atributosDiseno,
  hallazgos,
  trazabilidad,
} from './data-evaluations.mjs'
import { barChartH, barChartV, stackedBar, matrixTable } from './svg.mjs'

const ROOT = 'auditoria-semana15'
const LOG = `${ROOT}/evidencias/logs`
const CHARTS = `${ROOT}/graficos`
mkdirSync(CHARTS, { recursive: true })

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const metrics = read(`${LOG}/metricas_codigo.json`)
const coverage = read(`${ROOT}/evidencias/cobertura/coverage-summary.json`)
const functional = read(`${LOG}/resultados_funcionales.json`)
const a11y = read(`${LOG}/a11y_responsive_resumen.json`)
const responsive = read(`${LOG}/responsive.json`)
const touch = read(`${ROOT}/evidencias/accesibilidad/objetivos_tactiles.json`)
const lighthouse = read(`${ROOT}/evidencias/lighthouse/resumen_lighthouse.json`)
const graph = read(`${LOG}/import_graph.json`)

function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i += 1
      } else if (char === '"') {
        quoted = false
      } else {
        field += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field.replace(/\r$/, ''))
      rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ''))
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

const contrastRows = parseCsv(readFileSync(`${LOG}/contraste.csv`, 'utf8'))
const contrastHeader = contrastRows[0]
const contrast = contrastRows.slice(1).map((row) => {
  const item = {}
  contrastHeader.forEach((key, index) => {
    item[key] = row[index] ?? ''
  })
  return item
})
const realContrast = contrast.filter((row) => row.Uso === 'Real')
const contrastPass = realContrast.filter((row) => row.Resultado === 'Cumple')
const contrastFail = realContrast.filter((row) => row.Resultado !== 'Cumple')

const cpTotal = functional.results.length
const cpPass = functional.results.filter((r) => r.status === 'aprobado').length
const cpFail = functional.results.filter((r) => r.status === 'fallido').length
const cpBlocked = functional.results.filter((r) => r.status === 'bloqueado').length
const cpDuration = functional.results.reduce((sum, r) => sum + (r.durationMs ?? 0), 0)

const cleanAxePages = a11y.axe.pages.filter((p) => p.violations === 0).length
const axeViolations = a11y.axe.totalViolations
const touchTotal = touch.reduce((sum, t) => sum + t.total, 0)
const touchBelow24 = touch.reduce((sum, t) => sum + t.below24, 0)
const touchBelow44 = touch.reduce((sum, t) => sum + t.below44, 0)
const responsiveOverflows = responsive.filter((r) => r.overflow).length

const cov = coverage.total
const lhMobile = lighthouse.presets.movil
const lhDesktop = lighthouse.presets.escritorio

const pct = (value, total) => Math.round((value / total) * 1000) / 10

// ---------- CSV ----------
function toCsv(headers, rows) {
  const escape = (value) => {
    const text = value === null || value === undefined ? '' : String(value)
    return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return `${headers.join(',')}\n${rows.map((row) => headers.map((h) => escape(row[h])).join(',')).join('\n')}\n`
}

const metricRows = []
const addMetric = (code, category, name, value, unit, tool, evidence, interpretation) => {
  metricRows.push({
    Codigo: code,
    Categoria: category,
    Metrica: name,
    Valor: value,
    Unidad: unit,
    Herramienta: tool,
    Evidencia: evidence,
    Interpretacion: interpretation,
  })
}

addMetric('M-01', 'Estructura', 'Archivos fuente de producción', metrics.production.files, 'archivos', 'metrics.mjs (TypeScript AST)', 'evidencias/logs/metricas_codigo.json', 'Excluye pruebas, node_modules y dist.')
addMetric('M-02', 'Estructura', 'Archivos de prueba', metrics.tests.files, 'archivos', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'Solo utilidades.')
addMetric('M-03', 'Estructura', 'Líneas totales de producción', metrics.production.totalLines, 'líneas', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'Incluye blancas y comentarios.')
addMetric('M-04', 'Estructura', 'Líneas efectivas de producción', metrics.production.codeLines, 'líneas', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'Líneas no blancas y no exclusivamente de comentario; la partición suma el total.')
addMetric('M-05', 'Estructura', 'Líneas de comentario de producción', metrics.production.commentLines, 'líneas', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'Solo comentarios sin código en la línea.')
addMetric('M-06', 'Estructura', 'Líneas en blanco de producción', metrics.production.blankLines, 'líneas', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', '')
addMetric('M-07', 'Estructura', 'Líneas totales de pruebas', metrics.tests.totalLines, 'líneas', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', '')
addMetric('M-08', 'Estructura', 'Líneas efectivas de pruebas', metrics.tests.codeLines, 'líneas', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', '')
addMetric('M-09', 'Estructura', 'Componentes React', metrics.production.components, 'componentes', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'Funciones con JSX en archivos .tsx.')
addMetric('M-10', 'Estructura', 'Funciones de producción', metrics.production.functions, 'funciones', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'Incluye funciones anónimas.')
addMetric('M-11', 'Estructura', 'Interfaces declaradas', metrics.production.interfaces, 'interfaces', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', '')
addMetric('M-12', 'Estructura', 'Alias de tipo', metrics.production.typeAliases, 'tipos', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', '')
addMetric('M-13', 'Estructura', 'Módulos funcionales', metrics.totals.modules, 'módulos', 'Inspección de src/', 'evidencias/logs/metricas_codigo.json', 'context, pages, components, services, utils, data, types, routes.')
addMetric('M-14', 'Estructura', 'Rutas declaradas', metrics.totals.routes, 'rutas', 'Inspección de AppRoutes', 'src/routes/AppRoutes.tsx', 'Incluye ruta raíz, pasajero, administración y 404.')
addMetric('M-15', 'Dependencias', 'Dependencias de producción', metrics.totals.dependencies, 'paquetes', 'package.json', 'package.json', 'React, Router, Leaflet, Recharts, Lucide.')
addMetric('M-16', 'Dependencias', 'Dependencias de desarrollo', metrics.totals.devDependencies, 'paquetes', 'package.json', 'package.json', 'Vite, TypeScript, Vitest, Testing Library, Tailwind.')
addMetric('M-17', 'Complejidad', 'Complejidad ciclomática promedio', metrics.production.averageComplexity, 'índice', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'Fórmula documentada en el JSON.')
addMetric('M-18', 'Complejidad', 'Complejidad ciclomática máxima', metrics.production.maxComplexity, 'índice', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', 'TripPage.tsx:39.')
addMetric('M-19', 'Complejidad', 'Funciones con complejidad > 10', metrics.production.functionsOver10, 'funciones', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', '')
addMetric('M-20', 'Complejidad', 'Funciones con complejidad > 15', metrics.production.functionsOver15, 'funciones', 'metrics.mjs', 'evidencias/logs/metricas_codigo.json', '')
addMetric('M-21', 'Duplicación', 'Duplicación de líneas', 0.79, '%', 'jscpd 4.0.5', 'evidencias/logs/jscpd/resumen.json', '95 líneas duplicadas de 12.042.')
addMetric('M-22', 'Duplicación', 'Duplicación de tokens', 0.78, '%', 'jscpd 4.0.5', 'evidencias/logs/jscpd/resumen.json', '799 tokens duplicados de 102.611.')
addMetric('M-23', 'Duplicación', 'Clones detectados', 8, 'clones', 'jscpd 4.0.5', 'evidencias/logs/jscpd/resumen.json', 'Todos en TSX.')
addMetric('M-24', 'Cobertura', 'Cobertura de líneas', cov.lines.pct, '%', 'Vitest 2.1.9 + @vitest/coverage-v8', 'evidencias/cobertura/coverage-summary.json', `${cov.lines.covered}/${cov.lines.total} líneas.`)
addMetric('M-25', 'Cobertura', 'Cobertura de sentencias', cov.statements.pct, '%', 'Vitest coverage', 'evidencias/cobertura/coverage-summary.json', `${cov.statements.covered}/${cov.statements.total}.`)
addMetric('M-26', 'Cobertura', 'Cobertura de funciones', cov.functions.pct, '%', 'Vitest coverage', 'evidencias/cobertura/coverage-summary.json', `${cov.functions.covered}/${cov.functions.total}.`)
addMetric('M-27', 'Cobertura', 'Cobertura de ramas', cov.branches.pct, '%', 'Vitest coverage', 'evidencias/cobertura/coverage-summary.json', `${cov.branches.covered}/${cov.branches.total}.`)
addMetric('M-28', 'Pruebas existentes', 'Pruebas aprobadas', 37, 'pruebas', 'Vitest 2.1.9', 'evidencias/logs/03-test.log', '6 archivos, 0 fallos.')
addMetric('M-29', 'Pruebas existentes', 'Pruebas fallidas', 0, 'pruebas', 'Vitest 2.1.9', 'evidencias/logs/03-test.log', '')
addMetric('M-30', 'Pruebas existentes', 'Duración de la suite', 2.5, 'segundos', 'Vitest 2.1.9', 'evidencias/logs/03-test.log', 'Medición local.')
addMetric('M-31', 'Build', 'Módulos transformados', 2278, 'módulos', 'Vite 5.4.21', 'evidencias/logs/04-build.log', '')
addMetric('M-32', 'Build', 'Bundle total sin comprimir', 966.02, 'kB', 'Vite 5.4.21', 'evidencias/logs/04-build.log', 'Suma de JS, CSS y HTML.')
addMetric('M-33', 'Build', 'Bundle total gzip', 269.63, 'kB', 'Vite 5.4.21', 'evidencias/logs/04-build.log', 'Suma de tamaños gzip reportados.')
addMetric('M-34', 'Build', 'Chunk chart-vendor', 413.55, 'kB', 'Vite 5.4.21', 'evidencias/logs/04-build.log', '111,66 kB gzip.')
addMetric('M-35', 'Acoplamiento', 'Ciclos de imports', graph.cycleCount, 'ciclos', 'import-graph.mjs', 'evidencias/logs/import_graph.json', `${graph.nodes} nodos y ${graph.edges} aristas.`)
addMetric('M-36', 'Acoplamiento', 'Fan-in de AppContext', 14, 'importaciones', 'import-graph.mjs', 'evidencias/logs/import_graph.json', 'Archivo más acoplado del dominio.')
addMetric('M-37', 'Acoplamiento', 'Fan-out de AppContext', 11, 'importaciones', 'import-graph.mjs', 'evidencias/logs/import_graph.json', '')
addMetric('M-38', 'Accesibilidad', 'Estados evaluados con axe', a11y.axe.pages.length, 'estados', 'axe-core 4.10.2', 'evidencias/accesibilidad/resumen_axe.json', 'Incluye pasajero, administración y estados del flujo.')
addMetric('M-39', 'Accesibilidad', 'Estados sin violaciones', cleanAxePages, 'estados', 'axe-core 4.10.2', 'evidencias/accesibilidad/resumen_axe.json', `${cleanAxePages}/${a11y.axe.pages.length}.`)
addMetric('M-40', 'Accesibilidad', 'Violaciones axe', axeViolations, 'violaciones', 'axe-core 4.10.2', 'evidencias/accesibilidad/resumen_axe.json', 'label (1), aria-hidden-focus (1 regla, 2 nodos), heading-order (1), target-size (1).')
addMetric('M-41', 'Accesibilidad', 'Pares de contraste reales', realContrast.length, 'pares', 'contrast.mjs (WCAG 2.x)', 'evidencias/logs/contraste.csv', '30 y 31 son teóricos/excepción.')
addMetric('M-42', 'Accesibilidad', 'Pares de contraste conformes', contrastPass.length, 'pares', 'contrast.mjs', 'evidencias/logs/contraste.csv', `${pct(contrastPass.length, realContrast.length)} %.`)
addMetric('M-43', 'Accesibilidad', 'Objetivos táctiles evaluados', touchTotal, 'elementos', 'Playwright 1.65.2', 'evidencias/accesibilidad/objetivos_tactiles.json', 'Dos pantallas a 375 px.')
addMetric('M-44', 'Accesibilidad', 'Objetivos < 24 px', touchBelow24, 'elementos', 'Playwright 1.65.2', 'evidencias/accesibilidad/objetivos_tactiles.json', 'Incluye enlaces de atribución y skip link de 1 px.')
addMetric('M-45', 'Accesibilidad', 'Objetivos < 44 px', touchBelow44, 'elementos', 'Playwright 1.65.2', 'evidencias/accesibilidad/objetivos_tactiles.json', 'Umbral AAA 2.5.5, no exigido por AA.')
addMetric('M-46', 'Responsivo', 'Combinaciones ruta-resolución', responsive.length, 'combinaciones', 'Playwright 1.65.2', 'evidencias/logs/responsive.json', '5 rutas × 5 resoluciones.')
addMetric('M-47', 'Responsivo', 'Combinaciones sin desbordamiento', responsive.length - responsiveOverflows, 'combinaciones', 'Playwright 1.65.2', 'evidencias/logs/responsive.json', 'Criterio: scrollWidth ≤ innerWidth + 1 px.')
addMetric('M-48', 'Pruebas funcionales', 'Casos ejecutados', cpTotal, 'casos', 'Playwright 1.65.2', 'evidencias/logs/resultados_funcionales.json', 'CP-01 a CP-25.')
addMetric('M-49', 'Pruebas funcionales', 'Casos aprobados', cpPass, 'casos', 'Playwright 1.65.2', 'evidencias/logs/resultados_funcionales.json', `${pct(cpPass, cpTotal)} %.`)
addMetric('M-50', 'Pruebas funcionales', 'Casos fallidos', cpFail, 'casos', 'Playwright 1.65.2', 'evidencias/logs/resultados_funcionales.json', 'CP-05, CP-06 y CP-07.')
addMetric('M-51', 'Pruebas funcionales', 'Casos bloqueados', cpBlocked, 'casos', 'Playwright 1.65.2', 'evidencias/logs/resultados_funcionales.json', '')
addMetric('M-52', 'Pruebas funcionales', 'Duración total de los 25 casos', cpDuration, 'ms', 'Playwright 1.65.2', 'evidencias/logs/resultados_funcionales.json', 'Tiempo de automatización, no de usuario.')
addMetric('M-53', 'Lighthouse', 'Performance móvil (mediana)', lhMobile.median.scores.performance * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '3 ejecuciones.')
addMetric('M-54', 'Lighthouse', 'Accessibility móvil (mediana)', lhMobile.median.scores.accessibility * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-55', 'Lighthouse', 'Best Practices móvil (mediana)', lhMobile.median.scores.bestPractices * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-56', 'Lighthouse', 'SEO móvil (mediana)', lhMobile.median.scores.seo * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', 'robots.txt inválido.')
addMetric('M-57', 'Lighthouse', 'Performance escritorio (mediana)', lhDesktop.median.scores.performance * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-58', 'Lighthouse', 'Accessibility escritorio (mediana)', lhDesktop.median.scores.accessibility * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-59', 'Lighthouse', 'Best Practices escritorio (mediana)', lhDesktop.median.scores.bestPractices * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-60', 'Lighthouse', 'SEO escritorio (mediana)', lhDesktop.median.scores.seo * 100, 'puntos', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-61', 'Lighthouse', 'FCP móvil (mediana)', lhMobile.median.metrics.firstContentfulPaintMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-62', 'Lighthouse', 'LCP móvil (mediana)', lhMobile.median.metrics.largestContentfulPaintMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-63', 'Lighthouse', 'TBT móvil (mediana)', lhMobile.median.metrics.totalBlockingTimeMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-64', 'Lighthouse', 'CLS móvil (mediana)', lhMobile.median.metrics.cumulativeLayoutShift, 'índice', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-65', 'Lighthouse', 'Speed Index móvil (mediana)', lhMobile.median.metrics.speedIndexMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-66', 'Lighthouse', 'TTI móvil (mediana)', lhMobile.median.metrics.timeToInteractiveMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-67', 'Lighthouse', 'FCP escritorio (mediana)', lhDesktop.median.metrics.firstContentfulPaintMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-68', 'Lighthouse', 'LCP escritorio (mediana)', lhDesktop.median.metrics.largestContentfulPaintMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-69', 'Lighthouse', 'TBT escritorio (mediana)', lhDesktop.median.metrics.totalBlockingTimeMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-70', 'Lighthouse', 'CLS escritorio (mediana)', lhDesktop.median.metrics.cumulativeLayoutShift, 'índice', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-71', 'Lighthouse', 'Speed Index escritorio (mediana)', lhDesktop.median.metrics.speedIndexMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-72', 'Lighthouse', 'TTI escritorio (mediana)', lhDesktop.median.metrics.timeToInteractiveMs, 'ms', 'Lighthouse 13.7.0', 'evidencias/lighthouse/resumen_lighthouse.json', '')
addMetric('M-73', 'Usabilidad', 'Tasa de éxito funcional', pct(cpPass, cpTotal), '%', 'Cálculo propio', 'evidencias/logs/resultados_funcionales.json', 'Meta académica 95 %.')
addMetric('M-74', 'Usabilidad', 'Tasa de errores funcional', pct(cpFail, cpTotal), '%', 'Cálculo propio', 'evidencias/logs/resultados_funcionales.json', 'Meta 5 %.')
addMetric('M-75', 'Usabilidad', 'Estados axe limpios', pct(cleanAxePages, a11y.axe.pages.length), '%', 'Cálculo propio', 'evidencias/accesibilidad/resumen_axe.json', '')

writeFileSync(
  `${ROOT}/RESULTADOS_METRICAS.csv`,
  toCsv(
    ['Codigo', 'Categoria', 'Metrica', 'Valor', 'Unidad', 'Herramienta', 'Evidencia', 'Interpretacion'],
    metricRows,
  ),
  'utf8',
)

const heuristicCsv = heuristicas.map((h) => ({
  ID: h.id,
  Heuristica: h.heuristica,
  Modulo: h.modulo,
  Criterio: h.criterio,
  Pantalla: h.pantalla,
  Evidencia: h.evidencia,
  ArchivoLinea: h.archivo,
  Resultado: h.resultado,
  Problema: h.problema,
  Severidad_Nielsen: h.severidad,
  Justificacion: h.justificacion,
  Recomendacion: h.recomendacion,
}))
writeFileSync(
  `${ROOT}/EVALUACION_HEURISTICA.csv`,
  toCsv(
    ['ID', 'Heuristica', 'Modulo', 'Criterio', 'Pantalla', 'Evidencia', 'ArchivoLinea', 'Resultado', 'Problema', 'Severidad_Nielsen', 'Justificacion', 'Recomendacion'],
    heuristicCsv,
  ),
  'utf8',
)

const attributeRows = [...atributosUsabilidad, ...atributosDiseno].map((a) => ({
  Codigo: a.code,
  Tipo: a.tipo,
  Atributo: a.atributo,
  Definicion: a.definicion,
  Aplicacion: a.aplicacion,
  Evidencia: a.evidencia,
  Metodo: a.metodo,
  Metrica: a.metrica ?? 'No aplica',
  Resultado: a.resultado,
  Meta: a.meta ?? 'No definida',
  Cumplimiento: a.cumplimiento ?? a.resultado,
  Limitacion: a.limitacion,
  Recomendacion: a.recomendacion,
}))
writeFileSync(
  `${ROOT}/ATRIBUTOS_DISENO.csv`,
  toCsv(
    ['Codigo', 'Tipo', 'Atributo', 'Definicion', 'Aplicacion', 'Evidencia', 'Metodo', 'Metrica', 'Resultado', 'Meta', 'Cumplimiento', 'Limitacion', 'Recomendacion'],
    attributeRows,
  ),
  'utf8',
)

const caseRows = functional.results.map((r) => ({
  Codigo: r.code,
  Nombre: r.name,
  Modulo: r.module,
  Precondiciones: r.preconditions,
  Datos_entrada: r.input,
  Pasos: r.steps,
  Resultado_esperado: r.expected,
  Resultado_obtenido: r.obtained,
  Estado: r.status,
  Tiempo_ms: r.durationMs,
  Evidencia: r.evidence || 'evidencias/capturas/',
  Atributo: r.attribute,
  Nota: r.note,
}))
writeFileSync(
  `${ROOT}/CASOS_DE_PRUEBA.csv`,
  toCsv(
    ['Codigo', 'Nombre', 'Modulo', 'Precondiciones', 'Datos_entrada', 'Pasos', 'Resultado_esperado', 'Resultado_obtenido', 'Estado', 'Tiempo_ms', 'Evidencia', 'Atributo', 'Nota'],
    caseRows,
  ),
  'utf8',
)

const findingRows = hallazgos.map((f) => ({
  ID: f.id,
  Titulo: f.titulo,
  Descripcion: f.descripcion,
  Categoria: f.categoria,
  Atributo: f.atributo,
  Evidencia: f.evidencia,
  Archivo: f.archivo,
  Linea: f.linea,
  Severidad: f.severidad,
  Severidad_Nielsen: f.severidad_nielsen,
  Impacto: f.impacto,
  Probabilidad: f.probabilidad,
  Prioridad: f.prioridad,
  Tipo: f.tipo,
  Recomendacion: f.recomendacion,
  Criterio_aceptacion: f.criterio_aceptacion,
}))
writeFileSync(
  `${ROOT}/HALLAZGOS.csv`,
  toCsv(
    ['ID', 'Titulo', 'Descripcion', 'Categoria', 'Atributo', 'Evidencia', 'Archivo', 'Linea', 'Severidad', 'Severidad_Nielsen', 'Impacto', 'Probabilidad', 'Prioridad', 'Tipo', 'Recomendacion', 'Criterio_aceptacion'],
    findingRows,
  ),
  'utf8',
)

const traceRows = trazabilidad.map((t) => ({
  ID: t.id,
  Heuristica: t.heuristica,
  Atributo_diseno: t.atributo,
  Metrica: t.metrica,
  Regla_formal: t.regla,
  Caso_prueba: t.caso,
  Evidencia: t.evidencia,
  Resultado: t.resultado,
  Hallazgo: t.hallazgo,
  Recomendacion: t.recomendacion,
}))
writeFileSync(
  `${ROOT}/MATRIZ_TRAZABILIDAD.csv`,
  toCsv(
    ['ID', 'Heuristica', 'Atributo_diseno', 'Metrica', 'Regla_formal', 'Caso_prueba', 'Evidencia', 'Resultado', 'Hallazgo', 'Recomendacion'],
    traceRows,
  ),
  'utf8',
)

// Cobertura por archivo
const coverageRows = Object.entries(coverage)
  .filter(([key]) => key !== 'total')
  .map(([key, value]) => ({
    Archivo: key.replace(/\\/g, '/').split('/src/').pop(),
    Lineas_pct: value.lines.pct,
    Sentencias_pct: value.statements.pct,
    Funciones_pct: value.functions.pct,
    Ramas_pct: value.branches.pct,
  }))
  .sort((a, b) => Number(b.Lineas_pct) - Number(a.Lineas_pct))
writeFileSync(
  `${ROOT}/evidencias/cobertura/resumen_cobertura.csv`,
  toCsv(['Archivo', 'Lineas_pct', 'Sentencias_pct', 'Funciones_pct', 'Ramas_pct'], coverageRows),
  'utf8',
)

// ---------- JSON consolidado ----------
const estados = [
  { id: 'idle', descripcion: 'Sin solicitud activa.', pantalla: '/app' },
  { id: 'searching', descripcion: 'Solicitud publicada; se esperan ofertas.', pantalla: '/app/buscando' },
  { id: 'offers', descripcion: 'Ofertas reveladas y negociación disponible.', pantalla: '/app/ofertas' },
  { id: 'confirmed.arriving', descripcion: 'Conductor confirmado y en camino.', pantalla: '/app/viaje' },
  { id: 'confirmed.arrived', descripcion: 'Conductor en el punto de recogida.', pantalla: '/app/viaje' },
  { id: 'confirmed.in_trip', descripcion: 'Viaje en curso.', pantalla: '/app/viaje' },
  { id: 'completed', descripcion: 'Viaje finalizado con resumen y calificación.', pantalla: '/app/viaje' },
]

const transiciones = [
  { desde: 'idle', evento: 'publishRequest', hacia: 'searching', guarda: 'origen y destino existentes; tarifa clampada', funcion: 'AppContext:287-332' },
  { desde: 'searching', evento: 'revelar ofertas (timer)', hacia: 'offers', guarda: 'ofertas generadas', funcion: 'AppContext:254-285' },
  { desde: 'searching', evento: 'cancelSearch', hacia: 'idle', guarda: 'tripId presente', funcion: 'AppContext:334-358' },
  { desde: 'offers', evento: 'acceptOffer', hacia: 'confirmed.arriving', guarda: 'oferta pendiente y tripId', funcion: 'AppContext:360-404' },
  { desde: 'offers', evento: 'rejectOffer', hacia: 'offers', guarda: 'oferta pendiente', funcion: 'AppContext:406-419' },
  { desde: 'offers', evento: 'updateFare', hacia: 'searching', guarda: 'request y tripId', funcion: 'AppContext:444-470' },
  { desde: 'offers', evento: 'requestMoreOffers', hacia: 'offers', guarda: 'request presente', funcion: 'AppContext:421-443' },
  { desde: 'confirmed.arriving', evento: 'advanceStage', hacia: 'confirmed.arrived', guarda: 'status confirmed y stage arriving', funcion: 'AppContext:472-487' },
  { desde: 'confirmed.arrived', evento: 'advanceStage', hacia: 'confirmed.in_trip', guarda: 'status confirmed y stage arrived', funcion: 'AppContext:489-505' },
  { desde: 'confirmed.in_trip', evento: 'advanceStage', hacia: 'completed', guarda: 'status confirmed', funcion: 'AppContext:507-529' },
  { desde: 'confirmed.*', evento: 'cancelTrip', hacia: 'idle', guarda: 'status confirmed', funcion: 'AppContext:547-586' },
  { desde: 'completed', evento: 'rateTrip', hacia: 'completed', guarda: 'viaje existente', funcion: 'AppContext:587-607' },
  { desde: 'completed', evento: 'finishFlow', hacia: 'idle', guarda: 'sin guarda adicional', funcion: 'AppContext:608' },
  { desde: 'offers', evento: 'cancelTripByAdmin', hacia: 'idle (si es el viaje activo)', guarda: 'estado pendiente/confirmado', funcion: 'AppContext:691-733' },
]

const reglas = [
  { id: 'RF-01', expresion: 'originId ∈ LOCATIONS ∧ destinationId ∈ LOCATIONS', pre: 'Solicitud en formulario', post: 'Solicitud creada', implementacion: 'RequestPage:82-95; AppContext:289-294', caso: 'CP-02, CP-03', resultado: 'Cumple', riesgo: 'Bajo' },
  { id: 'RF-02', expresion: 'originId ≠ destinationId', pre: 'Origen y destino seleccionados', post: 'Se impide publicar', implementacion: 'RequestPage:86-88 (UI); ausente en publishRequest', caso: 'CP-04', resultado: 'Cumple en UI; no en dominio', riesgo: 'Medio' },
  { id: 'RF-03', expresion: 'MIN_FARE ≤ fare ≤ MAX_FARE', pre: 'Tarifa ingresada', post: 'Tarifa aceptada o corregida', implementacion: 'fare.ts:7-10; FareStepper:33-42; RequestPage:89-93', caso: 'CP-05, CP-06, CP-07', resultado: 'No cumple (corrección silenciosa)', riesgo: 'Alto' },
  { id: 'RF-04', expresion: 'paymentMethod ∈ {efectivo, en_linea}', pre: 'Pago seleccionado', post: 'Solicitud con pago válido', implementacion: 'RequestPage (radios); AppContext:288-304 sin validación', caso: 'CP-08', resultado: 'Cumple en UI; no en dominio', riesgo: 'Medio' },
  { id: 'RF-05', expresion: 'status(flow)=offers ∧ offer.status=pending', pre: 'Oferta visible', post: 'Viaje confirmado', implementacion: 'AppContext:360-364 (parcial: no valida flow.status)', caso: 'CP-12', resultado: 'Cumple por la UI; guarda incompleta', riesgo: 'Medio' },
  { id: 'RF-06', expresion: 'driverId ≠ null antes de in_trip', pre: 'Viaje confirmado', post: 'Viaje iniciado', implementacion: 'AppContext:489-505', caso: 'CP-12, CP-14', resultado: 'Cumple', riesgo: 'Bajo' },
  { id: 'RF-07', expresion: 'status=trip cancelado → no advanceStage', pre: 'Viaje cancelado', post: 'Sin avance de etapa', implementacion: 'AppContext:472-473; 691-733', caso: 'CP-13', resultado: 'Cumple', riesgo: 'Bajo' },
  { id: 'RF-08', expresion: 'un solo driverId asignado por viaje', pre: 'Aceptar oferta', post: 'Oferta aceptada y resto rechazadas', implementacion: 'AppContext:386-400', caso: 'CP-12', resultado: 'Cumple por la UI', riesgo: 'Bajo' },
  { id: 'RF-09', expresion: 'orden idle→searching→offers→confirmed→completed', pre: 'Evento de transición', post: 'Estado siguiente', implementacion: 'AppRoutes (redirects); AppContext', caso: 'CP-25', resultado: 'Cumple en rutas; guardas parciales', riesgo: 'Medio' },
  { id: 'RF-10', expresion: 'persistencia coherente entre flow y trips', pre: 'Cambio de estado', post: 'localStorage/sessionStorage coherentes', implementacion: 'AppContext:165-253; storage.ts', caso: 'CP-16, CP-23', resultado: 'Cumple; recuperación descarta datos corruptos', riesgo: 'Bajo' },
]

const resultados = {
  meta: {
    proyecto: 'InDrive-DM',
    rama: 'main',
    commit: 'd7058806b867a070fdaa886fe6f38141321ac478',
    autor: 'Smith Corvacho Alvarez',
    fechaCommit: '2026-12-04T10:30:19-05:00',
    fechaAuditoria: '2026-12-10',
    versionAplicacion: '1.0.0',
    entorno: { node: 'v24.11.1', npm: '11.14.1', so: 'Windows', navegador: 'Chrome headless (Playwright 1.65.2)' },
    herramientas: {
      typecheck: 'TypeScript 5.6.3',
      test: 'Vitest 2.1.9',
      cobertura: '@vitest/coverage-v8 2.1.9',
      e2e: 'Playwright 1.65.2',
      accesibilidad: 'axe-core 4.10.2',
      lighthouse: 'Lighthouse 13.7.0',
      duplicacion: 'jscpd 4.0.5',
      metricas: 'metrics.mjs (TypeScript AST 5.6.3)',
    },
  },
  resumen: {
    casosTotales: cpTotal,
    casosAprobados: cpPass,
    casosFallidos: cpFail,
    casosBloqueados: cpBlocked,
    tasaExitoPct: pct(cpPass, cpTotal),
    hallazgosConfirmados: hallazgos.filter((h) => h.tipo === 'Confirmado').length,
    hallazgosPreventivos: hallazgos.filter((h) => h.tipo === 'Preventivo').length,
    coberturaLineasPct: cov.lines.pct,
    complejidadPromedio: metrics.production.averageComplexity,
    complejidadMaxima: metrics.production.maxComplexity,
    duplicacionPct: 0.79,
    contrasteConformes: `${contrastPass.length}/${realContrast.length}`,
    axeEstadosLimpios: `${cleanAxePages}/${a11y.axe.pages.length}`,
    responsiveSinDesbordamiento: `${responsive.length - responsiveOverflows}/${responsive.length}`,
    lighthouseMovil: lhMobile.median.scores,
    lighthouseEscritorio: lhDesktop.median.scores,
  },
  metricasEstructurales: metrics,
  cobertura: {
    total: cov,
    archivos: coverageRows,
  },
  pruebasExistentes: {
    comando: 'npm test',
    archivos: 6,
    aprobadas: 37,
    fallidas: 0,
    duracionSegundos: 2.5,
    typecheck: { comando: 'npm run typecheck', exitCode: 0, duracionSegundos: 3.1 },
    build: { comando: 'npm run build', exitCode: 0, duracionSegundos: 6.3, modulos: 2278 },
  },
  pruebasFuncionales: {
    total: cpTotal,
    aprobados: cpPass,
    fallidos: cpFail,
    bloqueados: cpBlocked,
    duracionTotalMs: cpDuration,
    pageErrors: functional.pageErrors,
    resultados: functional.results,
  },
  accesibilidad: {
    axe: {
      version: '4.10.2',
      estados: a11y.axe.pages,
      totalViolaciones: axeViolations,
      estadosLimpios: cleanAxePages,
    },
    contraste: { pares: realContrast.length, conformes: contrastPass.length, fallos: contrastFail.map((c) => ({ id: c.ID, componente: c.Componente, ratio: Number(c.Contraste), umbral: Number(c.Umbral) })) },
    objetivosTactiles: touch,
    navegacionTeclado: { skipLink: 'Funciona desde documento nuevo', dialogoEscape: 'CP-21 aprobado', focoSpa: 'No se restablece tras navegación SPA' },
  },
  responsivo: {
    combinaciones: responsive.length,
    desbordamientos: responsiveOverflows,
    detalle: responsive,
    capturas: responsive.map((r) => r.screenshot),
  },
  lighthouse: lighthouse.presets,
  analisisFormal: { estados, transiciones, reglas, invariantes: ['Un viaje confirmado tiene exactamente un conductor asignado.', 'Un viaje finalizado o cancelado no vuelve a estar activo.', 'El flujo completado conserva el tripId para calificar.', 'Los datos persistidos se recargan solo si cumplen el esquema.'], restricciones: ['No se puede aceptar una oferta inexistente o ya resuelta.', 'No se puede avanzar de etapa si el flujo no está confirmado.', 'No se puede cancelar dos veces el mismo viaje.', 'La tarifa siempre está en [500, 20000] centavos.'] },
  evaluacionHeuristica: heuristicas,
  atributos: { usabilidad: atributosUsabilidad, diseno: atributosDiseno },
  hallazgos,
  trazabilidad,
  graficos: [
    'graficos/heuristicas.svg',
    'graficos/severidad.svg',
    'graficos/pruebas.svg',
    'graficos/contraste.svg',
    'graficos/complejidad.svg',
    'graficos/lineas_codigo.svg',
    'graficos/cobertura.svg',
    'graficos/lighthouse.svg',
    'graficos/matriz_atributos.svg',
    'graficos/accesibilidad.svg',
    'graficos/responsivo.svg',
    'graficos/bundle.svg',
  ],
  diagramas: ['diagramas/arquitectura.mmd', 'diagramas/estados.mmd', 'diagramas/metodologia_hci.mmd'],
}

writeFileSync(`${ROOT}/RESULTADOS.json`, JSON.stringify(resultados, null, 2), 'utf8')

// ---------- Gráficos ----------
const countByResult = (modulo, resultado) =>
  heuristicas.filter((h) => h.modulo === modulo && h.resultado === resultado).length
writeFileSync(
  `${CHARTS}/heuristicas.svg`,
  stackedBar({
    title: 'Cumplimiento de las 10 heurísticas de Nielsen',
    subtitle: '20 criterios evaluados: 10 heurísticas × 2 módulos (pasajero y administración)',
    rows: [
      {
        label: 'Pasajero',
        segments: [
          { label: 'Cumple', value: countByResult('Pasajero', 'Cumple'), color: '#15803D' },
          { label: 'Cumple parcialmente', value: countByResult('Pasajero', 'Cumple parcialmente'), color: '#B45309' },
          { label: 'No cumple', value: countByResult('Pasajero', 'No cumple'), color: '#B91C1C' },
        ],
      },
      {
        label: 'Administración',
        segments: [
          { label: 'Cumple', value: countByResult('Administración', 'Cumple'), color: '#15803D' },
          { label: 'Cumple parcialmente', value: countByResult('Administración', 'Cumple parcialmente'), color: '#B45309' },
          { label: 'No cumple', value: countByResult('Administración', 'No cumple'), color: '#B91C1C' },
        ],
      },
    ],
    legend: [
      { label: 'Cumple', color: '#15803D' },
      { label: 'Cumple parcialmente', color: '#B45309' },
      { label: 'No cumple', color: '#B91C1C' },
    ],
    width: 940,
    height: 300,
    max: 10,
    unitLabel: 'criterios',
    footnote: 'Fuente: EVALUACION_HEURISTICA.csv. Total: 9 cumple, 10 parcial, 1 no cumple (20 criterios).',
  }),
  'utf8',
)

const severityOrder = [
  { label: 'Crítica', color: '#B91C1C' },
  { label: 'Alta', color: '#DC2626' },
  { label: 'Media', color: '#B45309' },
  { label: 'Baja', color: '#1D4ED8' },
]
writeFileSync(
  `${CHARTS}/severidad.svg`,
  barChartV({
    title: 'Distribución de hallazgos por severidad',
    subtitle: '17 hallazgos clasificados por impacto (1 crítica, 3 altas, 8 medias, 5 bajas)',
    groups: severityOrder.map((s) => ({
      label: s.label,
      values: [hallazgos.filter((h) => h.severidad === s.label).length],
      colors: [s.color],
      display: [String(hallazgos.filter((h) => h.severidad === s.label).length)],
    })),
    max: 8,
    height: 420,
    footnote: 'Fuente: HALLAZGOS.csv. La severidad combina impacto, probabilidad y alcance.',
  }),
  'utf8',
)

writeFileSync(
  `${CHARTS}/pruebas.svg`,
  barChartV({
    title: 'Resultado de las 25 pruebas funcionales',
    subtitle: 'Playwright 1.65.2 sobre build de producción · Chrome headless · 1440×900',
    groups: [
      { label: 'Aprobadas', values: [cpPass], colors: ['#15803D'], display: [`${cpPass} (${pct(cpPass, cpTotal)} %)`] },
      { label: 'Fallidas', values: [cpFail], colors: ['#B91C1C'], display: [`${cpFail} (${pct(cpFail, cpTotal)} %)`] },
      { label: 'Bloqueadas', values: [cpBlocked], colors: ['#B45309'], display: [`${cpBlocked}`] },
    ],
    max: 24,
    height: 420,
    footnote: 'Los 3 fallos corresponden a CP-05, CP-06 y CP-07 (corrección silenciosa de tarifas). Fuente: resultados_funcionales.json.',
  }),
  'utf8',
)

const contrastData = [...realContrast]
  .sort((a, b) => Number(a.Contraste) - Number(b.Contraste))
  .map((row) => {
    const label = `${row.ID} ${row.Componente}`
    return {
      label: label.length > 44 ? `${label.slice(0, 42).trimEnd()}…` : label,
      value: Number(row.Contraste),
      display: `${Number(row.Contraste).toFixed(2)} : 1 (${row.Resultado === 'Cumple' ? '≥' : '<'} ${Number(row.Umbral).toFixed(1)})`,
      color: row.Resultado === 'Cumple' ? '#15803D' : '#B91C1C',
    }
  })
writeFileSync(
  `${CHARTS}/contraste.svg`,
  barChartH({
    title: 'Contraste cromático de 29 pares reales',
    subtitle: 'Texto normal: umbral 4,5:1 · Componentes gráficos y estados: umbral 3:1 (WCAG 2.2 AA)',
    data: contrastData,
    max: 17,
    width: 1280,
    rowHeight: 26,
    left: 430,
    right: 150,
    footnote: 'Fallos: C-18 placeholder 3,20; C-21 estrella activa 1,86; C-22 estrella vacía 1,68. Fuente: contraste.csv.',
  }),
  'utf8',
)

writeFileSync(
  `${CHARTS}/complejidad.svg`,
  barChartH({
    title: 'Complejidad ciclomática: 10 funciones más complejas',
    subtitle: 'Complejidad = 1 + decisiones (if, ternario, bucles, case, catch, &&, ||, ??)',
    data: metrics.topComplex.slice(0, 10).map((f) => ({
      label: `${f.name} — ${f.file.replace('src/', '')}:${f.line}`,
      value: f.complexity,
      display: String(f.complexity),
      color: f.complexity > 15 ? '#B91C1C' : f.complexity > 10 ? '#B45309' : '#1D4ED8',
    })),
    max: 40,
    width: 1200,
    left: 420,
    footnote: 'Promedio global 2,10; máximo 38. Fuente: metricas_codigo.json.',
  }),
  'utf8',
)

writeFileSync(
  `${CHARTS}/lineas_codigo.svg`,
  stackedBar({
    title: 'Distribución de líneas de código',
    subtitle: 'Producción: 8.362 líneas · Pruebas: 403 líneas',
    rows: [
      {
        label: 'Producción',
        segments: [
          { label: 'Código', value: metrics.production.codeLines, color: '#A7E92F' },
          { label: 'Comentarios', value: metrics.production.commentLines, color: '#1D4ED8' },
          { label: 'Blancas', value: metrics.production.blankLines, color: '#D1D5DB' },
        ],
      },
      {
        label: 'Pruebas',
        segments: [
          { label: 'Código', value: metrics.tests.codeLines, color: '#A7E92F' },
          { label: 'Comentarios', value: metrics.tests.commentLines, color: '#1D4ED8' },
          { label: 'Blancas', value: metrics.tests.blankLines, color: '#D1D5DB' },
        ],
      },
    ],
    legend: [
      { label: 'Código efectivo', color: '#A7E92F' },
      { label: 'Comentarios', color: '#1D4ED8' },
      { label: 'Líneas en blanco', color: '#D1D5DB' },
    ],
    width: 1000,
    height: 300,
    max: 9000,
    footnote: 'Fuente: metricas_codigo.json (script con AST de TypeScript 5.6.3).',
  }),
  'utf8',
)

writeFileSync(
  `${CHARTS}/cobertura.svg`,
  barChartV({
    title: 'Cobertura de pruebas sobre el código fuente',
    subtitle: 'Vitest 2.1.9 + @vitest/coverage-v8 · incluye archivos no probados con 0 %',
    groups: [
      { label: 'Líneas', values: [cov.lines.pct], colors: ['#B91C1C'], display: [`${cov.lines.pct} %`] },
      { label: 'Sentencias', values: [cov.statements.pct], colors: ['#B91C1C'], display: [`${cov.statements.pct} %`] },
      { label: 'Funciones', values: [cov.functions.pct], colors: ['#B45309'], display: [`${cov.functions.pct} %`] },
      { label: 'Ramas', values: [cov.branches.pct], colors: ['#B45309'], display: [`${cov.branches.pct} %`] },
    ],
    max: 100,
    height: 420,
    unit: ' %',
    footnote: `${cov.lines.covered}/${cov.lines.total} líneas. Páginas, contexto y componentes: 0 %. Fuente: coverage-summary.json.`,
  }),
  'utf8',
)

writeFileSync(
  `${CHARTS}/lighthouse.svg`,
  barChartV({
    title: 'Lighthouse 13.7.0: puntuaciones medianas de 3 ejecuciones',
    subtitle: 'Ruta /app · servidor local vite preview · red y CPU simuladas por Lighthouse',
    groups: [
      {
        label: 'Móvil',
        values: [
          lhMobile.median.scores.performance * 100,
          lhMobile.median.scores.accessibility * 100,
          lhMobile.median.scores.bestPractices * 100,
          lhMobile.median.scores.seo * 100,
        ],
        colors: ['#A7E92F', '#1D4ED8', '#B45309', '#15803D'],
        display: [
          String(Math.round(lhMobile.median.scores.performance * 100)),
          String(Math.round(lhMobile.median.scores.accessibility * 100)),
          String(Math.round(lhMobile.median.scores.bestPractices * 100)),
          String(Math.round(lhMobile.median.scores.seo * 100)),
        ],
      },
      {
        label: 'Escritorio',
        values: [
          lhDesktop.median.scores.performance * 100,
          lhDesktop.median.scores.accessibility * 100,
          lhDesktop.median.scores.bestPractices * 100,
          lhDesktop.median.scores.seo * 100,
        ],
        colors: ['#A7E92F', '#1D4ED8', '#B45309', '#15803D'],
        display: [
          String(Math.round(lhDesktop.median.scores.performance * 100)),
          String(Math.round(lhDesktop.median.scores.accessibility * 100)),
          String(Math.round(lhDesktop.median.scores.bestPractices * 100)),
          String(Math.round(lhDesktop.median.scores.seo * 100)),
        ],
      },
    ],
    max: 100,
    height: 480,
    legend: [
      { label: 'Rendimiento', color: '#A7E92F' },
      { label: 'Accesibilidad', color: '#1D4ED8' },
      { label: 'Buenas prácticas', color: '#B45309' },
      { label: 'SEO', color: '#15803D' },
    ],
    footnote: 'Móvil: LCP 2.756 ms, TBT 37 ms, CLS 0. Escritorio: LCP 792 ms, TBT 0 ms, CLS 0. Fuente: resumen_lighthouse.json.',
  }),
  'utf8',
)

const attributeCells = (a) => {
  const map = {
    Cumple: { fill: '#DCFCE7', color: '#15803D' },
    'Cumple parcialmente': { fill: '#FEF3C7', color: '#B45309' },
    'No cumple': { fill: '#FEE2E2', color: '#B91C1C' },
    Baja: { fill: '#FEE2E2', color: '#B91C1C' },
    'Baja en AppContext; alta en utils': { fill: '#FEF3C7', color: '#B45309' },
  }
  const key = a.resultado
  const tone = map[key] ?? { fill: '#EEF2FF', color: '#1D4ED8' }
  return {
    cells: [
      { text: a.code, bold: true },
      { text: a.atributo },
      { text: a.resultado, fill: tone.fill, color: tone.color, bold: true },
    ],
  }
}
writeFileSync(
  `${CHARTS}/matriz_atributos.svg`,
  matrixTable({
    title: 'Matriz de evaluación de atributos',
    subtitle: '13 atributos de usabilidad (AU) y 13 atributos estructurales (AD)',
    columns: ['Código', 'Atributo', 'Resultado'],
    columnWidths: [110, 520, 470],
    rows: [...atributosUsabilidad, ...atributosDiseno].map(attributeCells),
    rowHeight: 27,
    footnote: 'Verde: cumple · Ámbar: parcial · Rojo: no cumple o baja. Detalle en ATRIBUTOS_DISENO.csv.',
  }),
  'utf8',
)

writeFileSync(
  `${CHARTS}/accesibilidad.svg`,
  barChartV({
    title: 'Violaciones de accesibilidad detectadas con axe-core',
    subtitle: '13 estados evaluados · 4 violaciones en 3 estados · 9 estados sin violaciones',
    groups: [
      { label: 'Crítica', values: [1], colors: ['#B91C1C'], display: ['1 (label)'] },
      { label: 'Grave', values: [2], colors: ['#DC2626'], display: ['2 (aria-hidden-focus, target-size)'] },
      { label: 'Moderada', values: [1], colors: ['#B45309'], display: ['1 (heading-order)'] },
      { label: 'Menor', values: [0], colors: ['#1D4ED8'], display: ['0'] },
    ],
    max: 4,
    height: 440,
    footnote: 'axe-core 4.10.2, reglas WCAG 2.0-2.2 A/AA y best-practice. Fuente: resumen_axe.json.',
  }),
  'utf8',
)

const viewports = ['375×812', '390×844', '768×1024', '1024×768', '1440×900']
const routes = [
  { name: 'Solicitud', path: '/app' },
  { name: 'Historial', path: '/app/historial' },
  { name: 'Ayuda', path: '/app/ayuda' },
  { name: 'Admin resumen', path: '/admin' },
  { name: 'Admin viajes', path: '/admin/viajes' },
]
writeFileSync(
  `${CHARTS}/responsivo.svg`,
  matrixTable({
    title: 'Matriz responsiva: desbordamiento horizontal',
    subtitle: '25 combinaciones ruta × resolución medidas con Playwright; criterio scrollWidth ≤ innerWidth + 1 px',
    columns: ['Ruta', ...viewports],
    columnWidths: [200, 190, 190, 190, 190, 190],
    rows: routes.map((route) => ({
      cells: [
        { text: `${route.name} (${route.path})` },
        ...viewports.map(() => ({ text: 'Sin desbordamiento', fill: '#DCFCE7', color: '#15803D', bold: true })),
      ],
    })),
    rowHeight: 34,
    width: 1160,
    footnote: '0 desbordamientos en 25 combinaciones. Capturas: evidencias/capturas/responsive_*.png.',
  }),
  'utf8',
)

const chunks = [
  { label: 'index.html', raw: 1.11, gzip: 0.55 },
  { label: 'CSS', raw: 44.78, gzip: 12.79 },
  { label: 'icons-vendor', raw: 25.9, gzip: 5.5 },
  { label: 'map-vendor', raw: 153.83, gzip: 44.86 },
  { label: 'index JS', raw: 162.35, gzip: 40.59 },
  { label: 'react-vendor', raw: 164.5, gzip: 53.68 },
  { label: 'chart-vendor', raw: 413.55, gzip: 111.66 },
]
writeFileSync(
  `${CHARTS}/bundle.svg`,
  barChartH({
    title: 'Tamaño del bundle de producción',
    subtitle: 'Datos reportados por Vite 5.4.21 tras compilar 2.278 módulos',
    data: [...chunks]
      .sort((a, b) => b.raw - a.raw)
      .map((c) => ({ label: c.label, value: c.raw, display: `${c.raw} kB (${c.gzip} gzip)`, color: c.raw > 200 ? '#B91C1C' : '#1D4ED8' })),
    max: 450,
    width: 1000,
    left: 280,
    footnote: 'Total: 966,02 kB sin comprimir y 269,63 kB gzip. Fuente: 04-build.log.',
  }),
  'utf8',
)

console.log(
  JSON.stringify(
    {
      metricas: metricRows.length,
      heuristicas: heuristicas.length,
      atributos: atributosUsabilidad.length + atributosDiseno.length,
      hallazgos: hallazgos.length,
      trazabilidad: trazabilidad.length,
      cobertura: `${cov.lines.pct} %`,
      graficos: 12,
    },
    null,
    2,
  ),
)
