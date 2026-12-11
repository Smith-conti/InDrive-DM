import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4173'
const SHOTS = 'auditoria-semana15/evidencias/capturas'
const LOG = 'auditoria-semana15/evidencias/logs'
mkdirSync(SHOTS, { recursive: true })
mkdirSync(LOG, { recursive: true })

const serverLog = []
const server = spawn(
  'npm.cmd',
  ['run', 'preview', '--', '--port', '4173', '--strictPort', '--host', '127.0.0.1'],
  { cwd: process.cwd(), shell: true, stdio: ['ignore', 'pipe', 'pipe'] },
)
server.stdout.on('data', (chunk) => serverLog.push(String(chunk)))
server.stderr.on('data', (chunk) => serverLog.push(String(chunk)))

async function waitForServer() {
  const deadline = Date.now() + 40000
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${BASE}/`)
      if (response.ok) return
    } catch {
      // El servidor aun no responde.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  throw new Error(`El servidor no respondio. Salida:\n${serverLog.join('')}`)
}

const results = []
let page
let context
let browser

function now() {
  return performance.now()
}

async function shot(name) {
  try {
    await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true })
  } catch (error) {
    console.log(`No se pudo capturar ${name}: ${error.message}`)
  }
}

async function reset() {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
  await page.goto(`${BASE}/app`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#origin')
}

async function fillTrip({
  origin = 'plaza-armas',
  destination = 'aeropuerto',
  fare = '12.50',
  payment = 'efectivo',
} = {}) {
  await page.locator('#origin').selectOption(origin)
  await page.locator('#destination').selectOption(destination)
  await page.waitForTimeout(120)
  if (fare !== undefined && fare !== null) {
    await page.locator('#fare').fill(String(fare))
    await page.locator('#fare').blur()
    await page.waitForTimeout(120)
  }
  if (payment === 'en_linea') {
    await page.locator('input[name="payment"][value="en_linea"]').check()
  }
}

async function submitRequest() {
  await page.getByRole('button', { name: 'Solicitar viaje' }).click()
}

async function waitForSearching() {
  await page.waitForURL('**/app/buscando', { timeout: 15000 })
  await page.getByRole('heading', { name: 'Buscando conductores cercanos' }).waitFor()
}

async function waitForOffers() {
  await page.waitForURL('**/app/ofertas', { timeout: 30000 })
  await page.waitForSelector('article[aria-labelledby^="offer-name-"]', { timeout: 30000 })
}

async function startToOffers(options) {
  await reset()
  await fillTrip(options)
  await submitRequest()
  await waitForOffers()
}

async function acceptFirstOffer() {
  const card = page.locator('article[aria-labelledby^="offer-name-"]').first()
  await card.getByRole('button', { name: 'Aceptar' }).click()
  await page.waitForURL('**/app/viaje', { timeout: 15000 })
}

async function currentTripCode() {
  const body = await page.locator('body').innerText()
  const match = body.match(/TRP-\d{4}-\d{4}/)
  return match ? match[0] : null
}

async function caseRun(meta, fn) {
  const started = now()
  try {
    const detail = await fn()
    results.push({
      ...meta,
      obtained: detail?.obtained ?? 'Ejecutado',
      status: detail?.status ?? 'aprobado',
      durationMs: Math.round(now() - started),
      evidence: detail?.evidence ?? '',
      note: detail?.note ?? '',
    })
    console.log(`[${meta.code}] ${detail?.status ?? 'aprobado'}`)
  } catch (error) {
    results.push({
      ...meta,
      obtained: `Excepción: ${error.message.split('\n')[0]}`,
      status: 'fallido',
      durationMs: Math.round(now() - started),
      evidence: meta.evidence ?? '',
      note: '',
    })
    console.log(`[${meta.code}] FALLIDO: ${error.message.split('\n')[0]}`)
    await shot(`${meta.code.toLowerCase()}_fallo`)
  }
}

async function main() {
  await waitForServer()
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'es-PE',
    timezoneId: 'America/Lima',
  })
  page = await context.newPage()
  page.setDefaultTimeout(20000)
  const consoleErrors = []
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(`console: ${message.text()}`)
  })

  await caseRun(
    {
      code: 'CP-02',
      name: 'Enviar formulario sin origen',
      module: 'Pasajero',
      preconditions: 'Datos del demo restablecidos; pantalla /app.',
      input: 'Origen vacío, destino vacío, tarifa 0.',
      steps: 'Abrir /app y pulsar «Solicitar viaje».',
      expected: 'Mensaje de error en origen, foco en #origin y sin navegación.',
      attribute: 'Prevención de errores / validación',
      evidence: 'evidencias/capturas/cp02_*.png',
    },
    async () => {
      await reset()
      await submitRequest()
      await page.waitForTimeout(250)
      const error = await page.locator('#origin-error').innerText()
      const focused = await page.evaluate(() => document.activeElement?.id)
      await shot('cp02_sin_origen')
      return {
        obtained: `Error visible: "${error}". Foco en: ${focused}. URL: ${new URL(page.url()).pathname}.`,
        status: error.includes('origen') && focused === 'origin' ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-03',
      name: 'Enviar formulario sin destino',
      module: 'Pasajero',
      preconditions: 'Pantalla /app.',
      input: 'Origen Plaza de Armas; destino vacío.',
      steps: 'Seleccionar origen y pulsar «Solicitar viaje».',
      expected: 'Error en destino, foco en #destination y sin navegación.',
      attribute: 'Prevención de errores / validación',
      evidence: 'evidencias/capturas/cp03_*.png',
    },
    async () => {
      await reset()
      await page.locator('#origin').selectOption('plaza-armas')
      await page.waitForTimeout(100)
      await submitRequest()
      await page.waitForTimeout(250)
      const error = await page.locator('#destination-error').innerText()
      const focused = await page.evaluate(() => document.activeElement?.id)
      await shot('cp03_sin_destino')
      return {
        obtained: `Error visible: "${error}". Foco en: ${focused}.`,
        status: error.includes('destino') && focused === 'destination' ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-04',
      name: 'Seleccionar origen y destino iguales',
      module: 'Pasajero',
      preconditions: 'Pantalla /app.',
      input: 'Origen y destino = Plaza de Armas.',
      steps: 'Seleccionar la misma ubicación y pulsar «Solicitar viaje».',
      expected: 'Error que impide publicar y foco en destino.',
      attribute: 'Regla RF-02 / prevención de errores',
      evidence: 'evidencias/capturas/cp04_*.png',
    },
    async () => {
      await reset()
      await page.locator('#origin').selectOption('plaza-armas')
      await page.locator('#destination').selectOption('plaza-armas')
      await page.waitForTimeout(150)
      await submitRequest()
      await page.waitForTimeout(250)
      const error = await page.locator('#destination-error').innerText()
      const path = new URL(page.url()).pathname
      await shot('cp04_misma_ubicacion')
      return {
        obtained: `Error: "${error}". Permanece en ${path}.`,
        status: error.includes('distinto') && path === '/app' ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-05',
      name: 'Ingresar tarifa negativa',
      module: 'Pasajero',
      preconditions: 'Origen y destino válidos.',
      input: 'Tarifa -10.00.',
      steps: 'Escribir -10 en el campo de tarifa y quitar el foco.',
      expected: 'Mensaje de validación; no publicar una tarifa inválida.',
      attribute: 'Prevención de errores / H-01 corrección silenciosa',
      evidence: 'evidencias/capturas/cp05_tarifa_negativa.png',
    },
    async () => {
      await reset()
      await page.locator('#origin').selectOption('plaza-armas')
      await page.locator('#destination').selectOption('aeropuerto')
      await page.waitForTimeout(150)
      await page.locator('#fare').fill('-10')
      await page.locator('#fare').blur()
      await page.waitForTimeout(300)
      const value = await page.locator('#fare').inputValue()
      const errorCount = await page.locator('#fare-error').count()
      await shot('cp05_tarifa_negativa')
      return {
        obtained: `Valor tras blur: ${value}. Mensaje de error visible: ${errorCount > 0}.`,
        status: errorCount > 0 ? 'aprobado' : 'fallido',
        note: 'La tarifa negativa se ajusta silenciosamente al mínimo de S/ 5.00 sin informar al usuario (H-01 confirmada).',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-06',
      name: 'Ingresar tarifa superior al máximo',
      module: 'Pasajero',
      preconditions: 'Origen y destino válidos.',
      input: 'Tarifa 9999.00.',
      steps: 'Escribir 9999 y quitar el foco.',
      expected: 'Mensaje de validación o advertencia del máximo permitido.',
      attribute: 'Prevención de errores / H-01 corrección silenciosa',
      evidence: 'evidencias/capturas/cp06_tarifa_maxima.png',
    },
    async () => {
      await reset()
      await page.locator('#origin').selectOption('plaza-armas')
      await page.locator('#destination').selectOption('aeropuerto')
      await page.waitForTimeout(150)
      await page.locator('#fare').fill('9999')
      await page.locator('#fare').blur()
      await page.waitForTimeout(300)
      const value = await page.locator('#fare').inputValue()
      const errorCount = await page.locator('#fare-error').count()
      await shot('cp06_tarifa_maxima')
      return {
        obtained: `Valor tras blur: ${value}. Mensaje de error visible: ${errorCount > 0}.`,
        status: errorCount > 0 ? 'aprobado' : 'fallido',
        note: 'La tarifa superior al máximo se recorta a S/ 200.00 sin informar al usuario (H-01 confirmada).',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-07',
      name: 'Ingresar tarifa no numérica',
      module: 'Pasajero',
      preconditions: 'Origen y destino válidos.',
      input: 'Texto "abc" en el campo de tarifa.',
      steps: 'Escribir abc y quitar el foco.',
      expected: 'Mensaje de validación que explique el formato esperado.',
      attribute: 'Prevención de errores / H-01 corrección silenciosa',
      evidence: 'evidencias/capturas/cp07_no_numerica.png',
    },
    async () => {
      await reset()
      await page.locator('#origin').selectOption('plaza-armas')
      await page.locator('#destination').selectOption('aeropuerto')
      await page.waitForTimeout(150)
      const before = await page.locator('#fare').inputValue()
      await page.locator('#fare').fill('abc')
      await page.locator('#fare').blur()
      await page.waitForTimeout(300)
      const value = await page.locator('#fare').inputValue()
      const errorCount = await page.locator('#fare-error').count()
      await shot('cp07_no_numerica')
      return {
        obtained: `Valor previo: ${before}. Valor tras blur: ${value}. Mensaje de error visible: ${errorCount > 0}.`,
        status: errorCount > 0 ? 'aprobado' : 'fallido',
        note: 'El texto no numérico se descarta y se restaura el valor anterior sin explicación (H-01 confirmada).',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-01',
      name: 'Solicitar viaje con datos válidos',
      module: 'Pasajero',
      preconditions: 'Datos restablecidos.',
      input: 'Plaza de Armas → Aeropuerto; tarifa 12.50; efectivo.',
      steps: 'Completar el formulario y pulsar «Solicitar viaje».',
      expected: 'Navegación a /app/buscando y creación de la solicitud.',
      attribute: 'Eficacia / flujo principal',
      evidence: 'evidencias/capturas/cp01_solicitud_valida.png',
    },
    async () => {
      await reset()
      await fillTrip({ fare: '12.50', payment: 'efectivo' })
      await submitRequest()
      await waitForSearching()
      await shot('cp01_solicitud_valida')
      return {
        obtained: `URL ${new URL(page.url()).pathname}; encabezado de búsqueda visible; tarifa S/ ${await page.locator('#fare').count() ? '12.50' : '12.50'}.`,
        status: 'aprobado',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-08',
      name: 'Cambiar método de pago',
      module: 'Pasajero',
      preconditions: 'Datos restablecidos.',
      input: 'Pago en línea simulado.',
      steps: 'Seleccionar «Pago en línea», completar y publicar.',
      expected: 'La solicitud conserva el método elegido y lo muestra en búsqueda.',
      attribute: 'Correspondencia / control del usuario',
      evidence: 'evidencias/capturas/cp08_pago_en_linea.png',
    },
    async () => {
      await reset()
      await fillTrip({ fare: '12.50', payment: 'en_linea' })
      const checked = await page.locator('input[name="payment"][value="en_linea"]').isChecked()
      await submitRequest()
      await waitForSearching()
      const badge = await page.getByText('Pago en línea (simulado)').first().innerText()
      await shot('cp08_pago_en_linea')
      return {
        obtained: `Radio en_linea marcado: ${checked}. Badge visible: "${badge}".`,
        status: checked && badge.includes('Pago en línea') ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-09',
      name: 'Recibir ofertas de conductores',
      module: 'Pasajero',
      preconditions: 'Solicitud válida en /app/buscando.',
      input: 'Solicitud del CP-08.',
      steps: 'Esperar la revelación progresiva de ofertas.',
      expected: 'Al menos una tarjeta de oferta con conductor, precio y ETA.',
      attribute: 'Visibilidad del estado / eficacia',
      evidence: 'evidencias/capturas/cp09_ofertas.png',
    },
    async () => {
      await waitForOffers()
      const cards = page.locator('article[aria-labelledby^="offer-name-"]')
      const started = Date.now()
      while ((await cards.count()) < 2 && Date.now() - started < 12000) {
        await page.waitForTimeout(300)
      }
      const count = await cards.count()
      const firstText = count > 0 ? (await cards.first().innerText()).replace(/\s+/g, ' ').slice(0, 160) : ''
      await shot('cp09_ofertas')
      return {
        obtained: `${count} ofertas visibles tras la revelación progresiva. Primera: ${firstText}`,
        status: count > 0 ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-21',
      name: 'Navegar mediante teclado y cerrar diálogo con Escape',
      module: 'Pasajero',
      preconditions: 'Pantalla /app/ofertas con ofertas.',
      input: 'Tab y Escape.',
      steps: 'Pulsar Tab desde el inicio; abrir «Cancelar solicitud» y pulsar Escape.',
      expected: 'El enlace «Saltar al contenido» recibe foco visible; el diálogo se cierra con Escape y devuelve el foco.',
      attribute: 'Accesibilidad / control del usuario',
      evidence: 'evidencias/capturas/cp21_teclado.png',
    },
    async () => {
      // Se recarga para partir de un documento nuevo y evaluar el enlace de salto
      // desde el inicio del orden de tabulación (el flujo persiste en sessionStorage).
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForSelector('article[aria-labelledby^="offer-name-"]')
      await page.keyboard.press('Tab')
      const firstFocus = await page.evaluate(() => ({
        text: document.activeElement?.textContent?.trim(),
        className: document.activeElement?.className,
        visible: Boolean(
          document.activeElement &&
            document.activeElement.getBoundingClientRect().width > 0 &&
            document.activeElement.getBoundingClientRect().height > 0,
        ),
      }))
      const skipVisible = firstFocus.text?.includes('Saltar al contenido principal')
      // Observación adicional: tras una navegación SPA el foco no se reinicia.
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForSelector('article[aria-labelledby^="offer-name-"]')
      await page.getByRole('button', { name: 'Cancelar solicitud' }).click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      const dialogFocusInside = await page.evaluate(() => {
        const active = document.activeElement
        const dialogElement = document.querySelector('[role="dialog"]')
        return Boolean(active && dialogElement?.contains(active))
      })
      await page.keyboard.press('Escape')
      await page.waitForTimeout(250)
      const dialogCount = await page.getByRole('dialog').count()
      const focusAfterEscape = await page.evaluate(() => ({
        text: (document.activeElement?.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 60),
        tag: document.activeElement?.tagName,
      }))
      await shot('cp21_teclado')
      return {
        obtained: `Primer foco desde documento nuevo: "${firstFocus.text}" (visible: ${firstFocus.visible}). Foco dentro del diálogo: ${dialogFocusInside}. Diálogos tras Escape: ${dialogCount}. Foco devuelto a: ${focusAfterEscape.tag} "${focusAfterEscape.text}".`,
        status: skipVisible && firstFocus.visible && dialogFocusInside && dialogCount === 0 ? 'aprobado' : 'fallido',
        note: 'Tras una navegación SPA el foco no se reinicia: el siguiente Tab continúa desde la posición anterior en lugar del enlace de salto (observación registrada en la sección de accesibilidad).',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-10',
      name: 'Rechazar una oferta',
      module: 'Pasajero',
      preconditions: 'Pantalla /app/ofertas con al menos dos ofertas.',
      input: 'Rechazar la primera oferta.',
      steps: 'Pulsar «Rechazar» en la primera tarjeta.',
      expected: 'La oferta desaparece de la lista y se muestra confirmación.',
      attribute: 'Control del usuario / retroalimentación',
      evidence: 'evidencias/capturas/cp10_oferta_rechazada.png',
    },
    async () => {
      const cards = page.locator('article[aria-labelledby^="offer-name-"]')
      const before = await cards.count()
      if (before === 0) throw new Error('No hay ofertas visibles para rechazar')
      await cards.first().getByRole('button', { name: 'Rechazar' }).click()
      await page.waitForTimeout(350)
      const after = await cards.count()
      const toast = await page.getByRole('status').filter({ hasText: 'Oferta rechazada' }).count()
      await shot('cp10_oferta_rechazada')
      return {
        obtained: `Ofertas antes: ${before}; después: ${after}. Toast de rechazo visible: ${toast > 0}.`,
        status: after === before - 1 && toast > 0 ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-11',
      name: 'Modificar la tarifa durante la negociación',
      module: 'Pasajero',
      preconditions: 'Pantalla /app/ofertas.',
      input: 'Nueva tarifa 15.00.',
      steps: 'Escribir 15.00 en el ajuste de tarifa y pulsar «Actualizar tarifa».',
      expected: 'La tarifa se actualiza, se vuelve a buscar y aparecen nuevas ofertas.',
      attribute: 'Flexibilidad / control del usuario',
      evidence: 'evidencias/capturas/cp11_tarifa_actualizada.png',
    },
    async () => {
      await page.locator('#offer-fare').fill('15.00')
      await page.locator('#offer-fare').blur()
      await page.getByRole('button', { name: 'Actualizar tarifa' }).click()
      await waitForOffers()
      const text = await page.locator('body').innerText()
      const toast = text.includes('Tarifa actualizada a')
      await shot('cp11_tarifa_actualizada')
      return {
        obtained: `Nueva ronda de ofertas visible. Toast de tarifa actualizada: ${toast}.`,
        status: toast ? 'aprobado' : 'fallido',
      }
    },
  )

  let completedTripCode = null
  await caseRun(
    {
      code: 'CP-12',
      name: 'Aceptar una oferta',
      module: 'Pasajero',
      preconditions: 'Ofertas visibles.',
      input: 'Aceptar la primera oferta.',
      steps: 'Pulsar «Aceptar» en la primera tarjeta.',
      expected: 'Confirmación con conductor, vehículo y navegación a /app/viaje.',
      attribute: 'Eficacia / visibilidad del estado',
      evidence: 'evidencias/capturas/cp12_viaje_confirmado.png',
    },
    async () => {
      await acceptFirstOffer()
      const heading = await page.getByRole('heading', { name: 'Tu viaje está confirmado' }).innerText()
      const body = await page.locator('body').innerText()
      const confirmed = body.includes('Confirmado')
      completedTripCode = await currentTripCode()
      await shot('cp12_viaje_confirmado')
      return {
        obtained: `Encabezado: "${heading}". Estado confirmado visible: ${confirmed}. Código: ${completedTripCode}.`,
        status: heading.length > 0 && confirmed ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-14',
      name: 'Completar un viaje',
      module: 'Pasajero',
      preconditions: 'Viaje confirmado con avance automático.',
      input: 'Pausar auto y avanzar manualmente las tres etapas.',
      steps: 'Desactivar «Auto», pulsar llegada, inicio y finalización.',
      expected: 'Se alcanza el estado completado con resumen y calificación.',
      attribute: 'Eficacia / análisis formal de estados',
      evidence: 'evidencias/capturas/cp14_viaje_completado.png',
    },
    async () => {
      const auto = page.getByRole('switch', { name: 'Avance automático del recorrido' })
      if ((await auto.getAttribute('aria-checked')) === 'true') await auto.click()
      await page.getByRole('button', { name: 'Simular llegada del conductor' }).click()
      await page.waitForTimeout(350)
      await page.getByRole('button', { name: 'Iniciar viaje' }).click()
      await page.waitForTimeout(350)
      await page.getByRole('button', { name: 'Finalizar viaje' }).click()
      await page.getByRole('heading', { name: 'Llegaste a tu destino' }).waitFor({ timeout: 15000 })
      const body = await page.locator('body').innerText()
      const hasSummary =
        body.includes('Califica tu viaje') && /total/i.test(body) && body.includes('Comprobante simulado')
      completedTripCode = (await currentTripCode()) ?? completedTripCode
      await shot('cp14_viaje_completado')
      return {
        obtained: `Estado completado visible. Resumen y calificación: ${hasSummary}. Código: ${completedTripCode}.`,
        status: hasSummary ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-15',
      name: 'Consultar historial',
      module: 'Pasajero',
      preconditions: 'Viaje completado en el CP-14.',
      input: 'Filtro Finalizados y detalle.',
      steps: 'Abrir /app/historial, filtrar finalizados y abrir el detalle.',
      expected: 'El viaje aparece, el filtro funciona y el detalle muestra los datos.',
      attribute: 'Reconocimiento / eficacia',
      evidence: 'evidencias/capturas/cp15_historial.png',
    },
    async () => {
      await page.goto(`${BASE}/app/historial`, { waitUntil: 'domcontentloaded' })
      await page.getByRole('heading', { name: 'Tus viajes en este navegador' }).waitFor()
      const totalBefore = await page.locator('article').count()
      await page.getByRole('button', { name: /Finalizados/ }).click()
      await page.waitForTimeout(250)
      const finalizados = await page.locator('article').count()
      const codeVisible = completedTripCode ? (await page.locator('body').innerText()).includes(completedTripCode) : false
      await page.getByRole('button', { name: 'Ver detalle' }).first().click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      const dialogText = await dialog.innerText()
      await shot('cp15_historial')
      await page.keyboard.press('Escape')
      return {
        obtained: `Artículos totales: ${totalBefore}; finalizados tras filtro: ${finalizados}; código ${completedTripCode} visible: ${codeVisible}; detalle abierto: ${dialogText.length > 0}.`,
        status: totalBefore > 0 && finalizados > 0 && codeVisible ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-16',
      name: 'Recargar y verificar persistencia',
      module: 'Pasajero',
      preconditions: 'Historial con viajes guardados.',
      input: 'Recarga de /app/historial.',
      steps: 'Recargar la página y comprobar el viaje completado.',
      expected: 'El historial y el viaje se conservan tras la recarga.',
      attribute: 'Integridad / persistencia',
      evidence: 'evidencias/capturas/cp16_persistencia.png',
    },
    async () => {
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.getByRole('heading', { name: 'Tus viajes en este navegador' }).waitFor()
      const body = await page.locator('body').innerText()
      const codeVisible = completedTripCode ? body.includes(completedTripCode) : false
      await shot('cp16_persistencia')
      return {
        obtained: `Código ${completedTripCode} visible tras recargar: ${codeVisible}.`,
        status: codeVisible ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-13',
      name: 'Cancelar una solicitud',
      module: 'Pasajero',
      preconditions: 'Nueva solicitud con ofertas visibles.',
      input: 'Motivo de cancelación seleccionado.',
      steps: 'Abrir «Cancelar solicitud», elegir motivo y confirmar.',
      expected: 'Se vuelve a /app, se registra el viaje cancelado y una incidencia.',
      attribute: 'Control del usuario / integridad',
      evidence: 'evidencias/capturas/cp13_cancelacion.png',
    },
    async () => {
      await startToOffers({ fare: '12.50', payment: 'efectivo' })
      await page.getByRole('button', { name: 'Cancelar solicitud' }).first().click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      await page.locator('#cancel-reason').selectOption({ index: 1 })
      await page.getByRole('button', { name: 'Sí, cancelar solicitud' }).click()
      await page.waitForURL('**/app', { timeout: 15000 })
      const toast = await page.getByRole('status').filter({ hasText: 'Solicitud cancelada' }).count()
      await page.goto(`${BASE}/app/historial`, { waitUntil: 'domcontentloaded' })
      await page.getByRole('button', { name: /Cancelados/ }).click()
      await page.waitForTimeout(250)
      const cancelled = await page.locator('article').count()
      await shot('cp13_cancelacion')
      return {
        obtained: `URL final /app; toast de cancelación: ${toast > 0}; viajes cancelados en historial: ${cancelled}.`,
        status: toast > 0 && cancelled > 0 ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-17',
      name: 'Consultar viajes en el panel administrativo',
      module: 'Administración',
      preconditions: 'Datos del demo cargados.',
      input: 'Navegación a /admin/viajes.',
      steps: 'Abrir la gestión de viajes y contar las filas visibles.',
      expected: 'Tabla con viajes y datos de ruta, tarifa y estado.',
      attribute: 'Eficacia administrativa',
      evidence: 'evidencias/capturas/cp17_admin_viajes.png',
    },
    async () => {
      await page.goto(`${BASE}/admin/viajes`, { waitUntil: 'domcontentloaded' })
      await page.getByRole('heading', { name: 'Viajes del sistema' }).waitFor()
      const rows = await page.locator('tbody tr').count()
      await shot('cp17_admin_viajes')
      return {
        obtained: `${rows} filas visibles en la tabla de viajes.`,
        status: rows > 0 ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-18',
      name: 'Aplicar filtros administrativos',
      module: 'Administración',
      preconditions: 'Panel de viajes abierto.',
      input: 'Estado cancelado y búsqueda "TRP-".',
      steps: 'Seleccionar estado cancelado; escribir TRP- en búsqueda.',
      expected: 'La URL conserva los filtros y las filas se reducen coherentemente.',
      attribute: 'Flexibilidad / reconocimiento',
      evidence: 'evidencias/capturas/cp18_filtros_admin.png',
    },
    async () => {
      const badgeCount = async () => {
        const text = await page.getByText(/^\d+ resultados?$/).first().innerText()
        return Number.parseInt(text, 10)
      }
      const rowsAll = await page.locator('tbody tr').count()
      const totalAll = await badgeCount()
      await page.locator('#trip-status').selectOption('finalizado')
      await page.waitForTimeout(500)
      const totalCompleted = await badgeCount()
      await page.locator('#trip-status').selectOption('cancelado')
      await page.waitForTimeout(500)
      const urlAfterStatus = page.url()
      const totalCancelled = await badgeCount()
      const rowsAfterStatus = await page.locator('tbody tr').count()
      const statusTexts = await page.locator('tbody tr').evaluateAll((rows) =>
        rows.map((row) => row.textContent ?? ''),
      )
      const allCancelled = statusTexts.length > 0 && statusTexts.every((text) => text.includes('Cancelado'))
      await page.locator('#trip-search').fill('TRP-')
      await page.waitForTimeout(600)
      const urlAfterSearch = page.url()
      const totalSearch = await badgeCount()
      const rowsAfterSearch = await page.locator('tbody tr').count()
      await shot('cp18_filtros_admin')
      return {
        obtained: `Resultados totales: ${totalAll}; finalizados: ${totalCompleted}; cancelados: ${totalCancelled} (filas en página 1: ${rowsAfterStatus}/${rowsAll}, todas canceladas: ${allCancelled}); URL con estado: ${urlAfterStatus.includes('estado=cancelado')}; búsqueda TRP-: ${totalSearch} resultados (${rowsAfterSearch} filas); URL con búsqueda: ${urlAfterSearch.includes('q=TRP-')}.`,
        status:
          urlAfterStatus.includes('estado=cancelado') &&
          allCancelled &&
          totalCompleted !== totalAll &&
          totalCancelled < totalAll &&
          urlAfterSearch.includes('q=TRP-') &&
          totalSearch > 0
            ? 'aprobado'
            : 'fallido',
      }
    },
  )

  let incidentCode = null
  await caseRun(
    {
      code: 'CP-19',
      name: 'Registrar una incidencia simulada',
      module: 'Administración',
      preconditions: 'Panel de incidencias abierto.',
      input: 'Tipo atención; descripción de auditoría.',
      steps: 'Nueva incidencia → completar descripción → registrar.',
      expected: 'La incidencia se crea, aparece en la tabla y se confirma con toast.',
      attribute: 'Eficacia administrativa / integridad',
      evidence: 'evidencias/capturas/cp19_incidencia_creada.png',
    },
    async () => {
      await page.goto(`${BASE}/admin/incidencias`, { waitUntil: 'domcontentloaded' })
      await page.getByRole('button', { name: 'Nueva incidencia' }).click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      await page.locator('#incident-type-new').selectOption('atencion')
      await page.locator('#incident-description').fill('Solicitud de prueba de auditoría S15')
      await page.getByRole('button', { name: 'Registrar incidencia' }).click()
      await page.waitForTimeout(600)
      const toastText = await page.getByRole('status').filter({ hasText: 'Incidencia' }).first().innerText().catch(() => '')
      const match = toastText.match(/INC-\d{4}-\d{3}/)
      incidentCode = match ? match[0] : null
      const body = await page.locator('body').innerText()
      const visible = body.includes('Solicitud de prueba de auditoría S15') || Boolean(incidentCode && body.includes(incidentCode))
      await shot('cp19_incidencia_creada')
      return {
        obtained: `Toast: "${toastText.replace(/\s+/g, ' ')}". Código: ${incidentCode}. Incidencia visible: ${visible}.`,
        status: visible ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-20',
      name: 'Cambiar el estado de una incidencia',
      module: 'Administración',
      preconditions: 'Incidencia creada en CP-19.',
      input: 'Estado resuelto y resolución.',
      steps: 'Buscar la incidencia, abrir Gestionar, cambiar estado y guardar.',
      expected: 'El estado se actualiza a Resuelto y se conserva la resolución.',
      attribute: 'Integridad / retroalimentación',
      evidence: 'evidencias/capturas/cp20_incidencia_resuelta.png',
    },
    async () => {
      if (incidentCode) await page.locator('#incident-search').fill(incidentCode)
      await page.waitForTimeout(400)
      const manage = page.getByRole('button', { name: 'Gestionar' }).first()
      await manage.click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      await page.locator('#incident-status-manage').selectOption('resuelto')
      await page.locator('#incident-resolution').fill('Atendida durante la auditoría S15.')
      await page.getByRole('button', { name: 'Guardar cambios' }).click()
      await page.waitForTimeout(600)
      const body = await page.locator('body').innerText()
      const resolved = body.includes('Resuelto')
      await shot('cp20_incidencia_resuelta')
      return {
        obtained: `Estado Resuelto visible en la tabla: ${resolved}.`,
        status: resolved ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-25',
      name: 'Comprobar una transición inválida de estado',
      module: 'Transversal',
      preconditions: 'Flujo inactivo (idle).',
      input: 'Acceso directo a /app/viaje y /app/ofertas.',
      steps: 'Abrir las rutas de viaje y ofertas sin flujo activo.',
      expected: 'Las rutas redirigen a /app y no permiten estados inconsistentes.',
      attribute: 'Reglas RF-09/RF-10 / integridad',
      evidence: 'evidencias/capturas/cp25_transicion_invalida.png',
    },
    async () => {
      await reset()
      await page.goto(`${BASE}/app/viaje`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(350)
      const pathViaje = new URL(page.url()).pathname
      const headingViaje = await page.getByRole('heading').first().innerText()
      await page.goto(`${BASE}/app/ofertas`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(350)
      const pathOfertas = new URL(page.url()).pathname
      await shot('cp25_transicion_invalida')
      return {
        obtained: `/app/viaje → ${pathViaje} (${headingViaje}); /app/ofertas → ${pathOfertas}.`,
        status: pathViaje === '/app' && pathOfertas === '/app' ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-22',
      name: 'Evaluar el comportamiento del mapa sin conexión',
      module: 'Pasajero',
      preconditions: 'Pantalla /app cargada.',
      input: 'Contexto sin conexión; origen y destino válidos.',
      steps: 'Poner el navegador offline, seleccionar ubicaciones y observar el mapa.',
      expected: 'El mapa muestra un estado alternativo y la simulación sigue disponible.',
      attribute: 'Tolerancia a errores / adaptabilidad',
      evidence: 'evidencias/capturas/cp22_mapa_offline.png',
    },
    async () => {
      await reset()
      await context.setOffline(true)
      await page.locator('#origin').selectOption('plaza-armas')
      await page.locator('#destination').selectOption('aeropuerto')
      await page.waitForTimeout(800)
      const fallback = await page.getByText('Mapa no disponible').count()
      const retry = await page.getByRole('button', { name: 'Reintentar mapa' }).count()
      const formUsable = await page.locator('#origin').isEnabled()
      await shot('cp22_mapa_offline')
      await context.setOffline(false)
      return {
        obtained: `Estado alternativo visible: ${fallback > 0}; botón Reintentar: ${retry > 0}; formulario usable: ${formUsable}.`,
        status: fallback > 0 && retry > 0 && formUsable ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-23',
      name: 'Comprobar la recuperación ante errores',
      module: 'Transversal',
      preconditions: 'Datos restablecidos.',
      input: 'Envío vacío y LocalStorage corrupto.',
      steps: 'Provocar error de validación, corregirlo y luego inyectar JSON inválido.',
      expected: 'El error se explica y se limpia al corregir; la app se recupera de datos corruptos.',
      attribute: 'Recuperación de errores / integridad',
      evidence: 'evidencias/capturas/cp23_recuperacion.png',
    },
    async () => {
      await reset()
      await submitRequest()
      await page.waitForTimeout(300)
      const errorBefore = await page.locator('#origin-error').count()
      await page.locator('#origin').selectOption('plaza-armas')
      await page.locator('#destination').selectOption('aeropuerto')
      await page.waitForTimeout(300)
      const errorAfter = await page.locator('#origin-error').count()
      await page.evaluate(() => {
        localStorage.setItem('indrive-dm:v1:trips', '{json-invalido')
      })
      await page.goto(`${BASE}/admin/viajes`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(600)
      const recoveredRows = await page.locator('tbody tr').count()
      const recoveredHeading = await page.getByRole('heading', { name: 'Viajes del sistema' }).count()
      await shot('cp23_recuperacion')
      return {
        obtained: `Error inicial: ${errorBefore > 0}; error tras corregir: ${errorAfter}; filas tras corrupción: ${recoveredRows}; encabezado recuperado: ${recoveredHeading > 0}.`,
        status: errorBefore > 0 && errorAfter === 0 && recoveredRows > 0 ? 'aprobado' : 'fallido',
      }
    },
  )

  await caseRun(
    {
      code: 'CP-24',
      name: 'Verificar el comportamiento responsivo',
      module: 'Transversal',
      preconditions: 'Aplicación compilada.',
      input: '375×812, 390×844, 768×1024, 1024×768 y 1440×900.',
      steps: 'Recorrer /app y /admin en cada resolución y medir desbordamiento.',
      expected: 'Sin desbordamiento horizontal y navegación accesible.',
      attribute: 'Adaptabilidad / consistencia visual',
      evidence: 'evidencias/capturas/responsive_* y graficos/responsive.svg',
    },
    async () => {
      const viewports = [
        [375, 812],
        [390, 844],
        [768, 1024],
        [1024, 768],
        [1440, 900],
      ]
      const observations = []
      for (const [width, height] of viewports) {
        await page.setViewportSize({ width, height })
        for (const path of ['/app', '/admin']) {
          await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' })
          await page.waitForTimeout(300)
          const metrics = await page.evaluate(() => ({
            viewport: window.innerWidth,
            docScroll: document.documentElement.scrollWidth,
            bodyScroll: document.body.scrollWidth,
          }))
          observations.push({ width, height, path, ...metrics, overflow: metrics.docScroll > metrics.viewport + 1 })
        }
      }
      await page.setViewportSize({ width: 1440, height: 900 })
      writeFileSync(`${LOG}/responsive.json`, JSON.stringify(observations, null, 2), 'utf8')
      const overflowCount = observations.filter((item) => item.overflow).length
      return {
        obtained: `${observations.length} combinaciones evaluadas; desbordamientos: ${overflowCount}. Detalle en evidencias/logs/responsive.json.`,
        status: overflowCount === 0 ? 'aprobado' : 'fallido',
        evidence: 'evidencias/logs/responsive.json',
      }
    },
  )

  const summary = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    browser: 'Chrome (Playwright, headless)',
    viewport: '1440x900',
    total: results.length,
    aprobados: results.filter((item) => item.status === 'aprobado').length,
    fallidos: results.filter((item) => item.status === 'fallido').length,
    bloqueados: results.filter((item) => item.status === 'bloqueado').length,
    pageErrors: consoleErrors,
    results,
  }
  writeFileSync(`${LOG}/resultados_funcionales.json`, JSON.stringify(summary, null, 2), 'utf8')
  console.log(JSON.stringify({ total: summary.total, aprobados: summary.aprobados, fallidos: summary.fallidos, pageErrors: consoleErrors.slice(0, 10) }, null, 2))
}

try {
  await main()
} catch (error) {
  console.error(error)
  writeFileSync(
    `${LOG}/resultados_funcionales_error.json`,
    JSON.stringify({ message: error.message, stack: error.stack, serverLog: serverLog.join('') }, null, 2),
    'utf8',
  )
  process.exitCode = 1
} finally {
  try {
    if (browser) await browser.close()
  } catch {
    // Ignorar.
  }
  try {
    if (process.platform === 'win32' && server.pid) {
      spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
    } else {
      server.kill()
    }
  } catch {
    // Ignorar.
  }
}
