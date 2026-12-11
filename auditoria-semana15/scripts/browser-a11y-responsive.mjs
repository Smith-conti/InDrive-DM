import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4173'
const SHOTS = 'auditoria-semana15/evidencias/capturas'
const A11Y = 'auditoria-semana15/evidencias/accesibilidad'
const LOG = 'auditoria-semana15/evidencias/logs'
for (const dir of [SHOTS, A11Y, LOG]) mkdirSync(dir, { recursive: true })

const serverLog = []
const server = spawn(
  'npm.cmd',
  ['run', 'preview', '--', '--port', '4173', '--strictPort', '--host', '127.0.0.1'],
  { cwd: process.cwd(), shell: true, stdio: ['ignore', 'pipe', 'pipe'] },
)
server.stdout.on('data', (c) => serverLog.push(String(c)))
server.stderr.on('data', (c) => serverLog.push(String(c)))

async function waitForServer() {
  const deadline = Date.now() + 40000
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${BASE}/`)
      if (r.ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 1000))
  }
  throw new Error(`Servidor no disponible:\n${serverLog.join('')}`)
}

const axeSource = 'node_modules/axe-core/axe.min.js'

function simplify(result) {
  return {
    url: result.url,
    testEngine: result.testEngine,
    timestamp: result.timestamp,
    violations: result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      description: v.description,
      helpUrl: v.helpUrl,
      tags: v.tags,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        html: n.html?.slice(0, 400),
        failureSummary: n.failureSummary,
      })),
    })),
    passes: result.passes.map((p) => ({ id: p.id, impact: p.impact, nodes: p.nodes.length })),
    incomplete: result.incomplete.map((i) => ({ id: i.id, impact: i.impact, nodes: i.nodes.length })),
  }
}

async function runAxe(page, name) {
  await page.addScriptTag({ path: axeSource })
  const result = await page.evaluate(async () => {
    // @ts-ignore
    return await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
      resultTypes: ['violations', 'passes', 'incomplete'],
    })
  })
  const simplified = simplify(result)
  writeFileSync(`${A11Y}/axe_${name}.json`, JSON.stringify(simplified, null, 2), 'utf8')
  return {
    page: name,
    url: page.url(),
    violations: simplified.violations.length,
    critical: simplified.violations.filter((v) => v.impact === 'critical').length,
    serious: simplified.violations.filter((v) => v.impact === 'serious').length,
    moderate: simplified.violations.filter((v) => v.impact === 'moderate').length,
    minor: simplified.violations.filter((v) => v.impact === 'minor').length,
    rules: simplified.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
    incomplete: simplified.incomplete.reduce((sum, i) => sum + i.nodes, 0),
    passes: simplified.passes.length,
  }
}

const summary = { generatedAt: new Date().toISOString(), base: BASE, engine: '', pages: [] }

try {
  await waitForServer()
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'es-PE',
    timezoneId: 'America/Lima',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(25000)

  // Datos limpios y semilla
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  const staticPages = [
    ['inicio', '/'],
    ['solicitud', '/app'],
    ['historial', '/app/historial'],
    ['ayuda', '/app/ayuda'],
    ['admin_resumen', '/admin'],
    ['admin_viajes', '/admin/viajes'],
    ['admin_conductores', '/admin/conductores'],
    ['admin_incidencias', '/admin/incidencias'],
    ['admin_configuracion', '/admin/configuracion'],
  ]

  for (const [name, path] of staticPages) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(700)
    summary.engine = (await page.evaluate(() => window.axe?.version)) ?? summary.engine
    const record = await runAxe(page, name)
    summary.pages.push(record)
    await page.screenshot({ path: `${SHOTS}/a11y_${name}.png`, fullPage: true })
    console.log(`axe ${name}: ${record.violations} violaciones`)
  }

  // Estados del flujo: búsqueda, ofertas, viaje confirmado y completado
  await page.goto(`${BASE}/app`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#origin')
  await page.locator('#origin').selectOption('plaza-armas')
  await page.locator('#destination').selectOption('aeropuerto')
  await page.locator('#fare').fill('12.50')
  await page.locator('#fare').blur()
  await page.getByRole('button', { name: 'Solicitar viaje' }).click()
  await page.waitForURL('**/app/buscando', { timeout: 15000 })
  await page.waitForTimeout(400)
  summary.pages.push(await runAxe(page, 'buscando'))
  await page.screenshot({ path: `${SHOTS}/a11y_buscando.png`, fullPage: true })

  await page.waitForURL('**/app/ofertas', { timeout: 30000 })
  await page.waitForSelector('article[aria-labelledby^="offer-name-"]', { timeout: 30000 })
  await page.waitForTimeout(3500)
  summary.pages.push(await runAxe(page, 'ofertas'))
  await page.screenshot({ path: `${SHOTS}/a11y_ofertas.png`, fullPage: true })

  await page.locator('article[aria-labelledby^="offer-name-"]').first().getByRole('button', { name: 'Aceptar' }).click()
  await page.waitForURL('**/app/viaje', { timeout: 15000 })
  await page.waitForTimeout(500)
  summary.pages.push(await runAxe(page, 'viaje_confirmado'))
  await page.screenshot({ path: `${SHOTS}/a11y_viaje_confirmado.png`, fullPage: true })

  const auto = page.getByRole('switch', { name: 'Avance automático del recorrido' })
  if ((await auto.getAttribute('aria-checked')) === 'true') await auto.click()
  await page.getByRole('button', { name: 'Simular llegada del conductor' }).click()
  await page.waitForTimeout(350)
  await page.getByRole('button', { name: 'Iniciar viaje' }).click()
  await page.waitForTimeout(350)
  await page.getByRole('button', { name: 'Finalizar viaje' }).click()
  await page.getByRole('heading', { name: 'Llegaste a tu destino' }).waitFor({ timeout: 15000 })
  await page.waitForTimeout(400)
  summary.pages.push(await runAxe(page, 'viaje_completado'))
  await page.screenshot({ path: `${SHOTS}/a11y_viaje_completado.png`, fullPage: true })

  writeFileSync(`${A11Y}/resumen_axe.json`, JSON.stringify(summary, null, 2), 'utf8')

  // ---- Responsivo: 5 resoluciones x 5 rutas ----
  const viewports = [
    [375, 812],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]
  const routes = [
    ['solicitud', '/app'],
    ['historial', '/app/historial'],
    ['ayuda', '/app/ayuda'],
    ['admin_resumen', '/admin'],
    ['admin_viajes', '/admin/viajes'],
  ]
  const responsive = []
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height })
    for (const [name, path] of routes) {
      await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(450)
      const metrics = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        docScrollHeight: document.documentElement.scrollHeight,
      }))
      const file = `responsive_${width}x${height}_${name}.png`
      await page.screenshot({ path: `${SHOTS}/${file}` })
      responsive.push({
        width,
        height,
        route: path,
        name,
        screenshot: `evidencias/capturas/${file}`,
        ...metrics,
        overflow: metrics.docScrollWidth > metrics.innerWidth + 1,
      })
      console.log(`responsive ${width}x${height} ${path}: overflow=${metrics.docScrollWidth > metrics.innerWidth + 1}`)
    }
  }
  writeFileSync(`${LOG}/responsive.json`, JSON.stringify(responsive, null, 2), 'utf8')

  // ---- Objetivos táctiles a 375 px ----
  const touch = []
  for (const [name, path] of [
    ['solicitud', '/app'],
    ['admin_viajes', '/admin/viajes'],
  ]) {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(500)
    const items = await page.evaluate(() => {
      const nodes = Array.from(
        document.querySelectorAll('a[href], button, input, select, textarea, [role="button"], [role="switch"]'),
      )
      const visible = (el) => {
        const style = window.getComputedStyle(el)
        const rect = el.getBoundingClientRect()
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          rect.width > 0 &&
          rect.height > 0 &&
          !el.closest('[aria-hidden="true"]')
        )
      }
      return nodes
        .filter(visible)
        .map((el) => {
          const rect = el.getBoundingClientRect()
          const text = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '')
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 70)
          return {
            tag: el.tagName,
            text,
            width: Math.round(rect.width * 10) / 10,
            height: Math.round(rect.height * 10) / 10,
            tooSmall24: rect.width < 24 || rect.height < 24,
            tooSmall44: rect.width < 44 || rect.height < 44,
          }
        })
    })
    touch.push({
      page: name,
      route: path,
      total: items.length,
      below24: items.filter((i) => i.tooSmall24).length,
      below44: items.filter((i) => i.tooSmall44).length,
      examples: items.filter((i) => i.tooSmall44).slice(0, 20),
    })
    await page.screenshot({ path: `${SHOTS}/tactil_${name}.png` })
    console.log(`tactil ${name}: ${items.filter((i) => i.tooSmall44).length}/${items.length} < 44px`)
  }
  writeFileSync(`${A11Y}/objetivos_tactiles.json`, JSON.stringify(touch, null, 2), 'utf8')

  writeFileSync(
    `${LOG}/a11y_responsive_resumen.json`,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        axe: {
          engine: summary.engine,
          pages: summary.pages.map((p) => ({
            page: p.page,
            violations: p.violations,
            critical: p.critical,
            serious: p.serious,
            moderate: p.moderate,
            minor: p.minor,
            rules: p.rules,
          })),
          totalViolations: summary.pages.reduce((s, p) => s + p.violations, 0),
        },
        responsive: {
          combinations: responsive.length,
          overflows: responsive.filter((r) => r.overflow).length,
        },
        touch,
      },
      null,
      2,
    ),
    'utf8',
  )

  await browser.close()
} catch (error) {
  console.error(error)
  writeFileSync(`${LOG}/a11y_responsive_error.json`, JSON.stringify({ message: error.message, stack: error.stack, serverLog: serverLog.join('') }, null, 2), 'utf8')
  process.exitCode = 1
} finally {
  try {
    if (process.platform === 'win32' && server.pid) spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
    else server.kill()
  } catch {}
}
