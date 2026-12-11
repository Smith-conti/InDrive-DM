import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const BASE = 'http://127.0.0.1:4173'
const OUT = 'auditoria-semana15/evidencias/lighthouse'
mkdirSync(OUT, { recursive: true })

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const LH_CLI = resolve('node_modules/lighthouse/cli/index.js')
if (!existsSync(LH_CLI)) throw new Error(`No se encontro Lighthouse en ${LH_CLI}`)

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

function runLighthouse(label, flags) {
  return new Promise((resolvePromise, reject) => {
    const outPath = `${OUT}/${label}.json`
    const args = [
      LH_CLI,
      `${BASE}/app`,
      '--output=json',
      `--output-path=${outPath}`,
      `--chrome-flags=--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage`,
      '--quiet',
      '--max-wait-for-load=45000',
      '--only-categories=performance,accessibility,best-practices,seo',
      ...flags,
    ]
    const child = spawn(process.execPath, args, {
      cwd: process.cwd(),
      env: { ...process.env, CHROME_PATH: CHROME },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const log = []
    child.stdout.on('data', (c) => log.push(String(c)))
    child.stderr.on('data', (c) => log.push(String(c)))
    child.on('error', reject)
    child.on('close', (code) => {
      if (code !== 0) reject(new Error(`Lighthouse ${label} salio con ${code}:\n${log.join('')}`))
      else resolvePromise(outPath)
    })
  })
}

function extract(file) {
  const data = JSON.parse(readFileSync(file, 'utf8'))
  const a = data.audits
  return {
    file,
    lighthouseVersion: data.lighthouseVersion,
    requestedUrl: data.requestedUrl,
    finalUrl: data.finalUrl,
    fetchTime: data.fetchTime,
    scores: {
      performance: data.categories.performance?.score,
      accessibility: data.categories.accessibility?.score,
      bestPractices: data.categories['best-practices']?.score,
      seo: data.categories.seo?.score,
    },
    metrics: {
      firstContentfulPaintMs: Math.round(a['first-contentful-paint']?.numericValue ?? 0),
      largestContentfulPaintMs: Math.round(a['largest-contentful-paint']?.numericValue ?? 0),
      totalBlockingTimeMs: Math.round(a['total-blocking-time']?.numericValue ?? 0),
      cumulativeLayoutShift: Math.round((a['cumulative-layout-shift']?.numericValue ?? 0) * 1000) / 1000,
      speedIndexMs: Math.round(a['speed-index']?.numericValue ?? 0),
      timeToInteractiveMs: Math.round(a['interactive']?.numericValue ?? 0),
      totalByteWeight: a['total-byte-weight']?.numericValue ?? 0,
    },
    diagnostics: {
      mainThreadWorkMs: Math.round(a['mainthread-work-breakdown']?.numericValue ?? 0),
      bootupTimeMs: Math.round(a['bootup-time']?.numericValue ?? 0),
      unusedJsBytes: a['unused-javascript']?.details?.overallSavingsBytes ?? 0,
      renderBlockingMs: Math.round(a['render-blocking-resources']?.numericValue ?? 0),
    },
    failedAudits: Object.entries(a)
      .filter(([, audit]) => audit && audit.score !== null && audit.score < 1 && audit.scoreDisplayMode !== 'informative')
      .map(([id, audit]) => ({ id, score: audit.score, title: audit.title }))
      .slice(0, 40),
  }
}

function median(values) {
  const numbers = values.filter((v) => typeof v === 'number').sort((x, y) => x - y)
  if (numbers.length === 0) return null
  const middle = Math.floor(numbers.length / 2)
  return numbers.length % 2 === 0 ? (numbers[middle - 1] + numbers[middle]) / 2 : numbers[middle]
}

const summary = { generatedAt: new Date().toISOString(), url: `${BASE}/app`, presets: {} }

try {
  await waitForServer()
  for (const [preset, flags] of [
    ['movil', []],
    ['escritorio', ['--preset=desktop']],
  ]) {
    const runs = []
    for (let i = 1; i <= 3; i += 1) {
      const label = `lighthouse_${preset}_run${i}`
      console.log(`Ejecutando ${label}...`)
      const file = await runLighthouse(label, flags)
      runs.push(extract(file))
      console.log(`  ${label} OK`)
    }
    summary.presets[preset] = {
      runs,
      median: {
        scores: {
          performance: median(runs.map((r) => r.scores.performance)),
          accessibility: median(runs.map((r) => r.scores.accessibility)),
          bestPractices: median(runs.map((r) => r.scores.bestPractices)),
          seo: median(runs.map((r) => r.scores.seo)),
        },
        metrics: {
          firstContentfulPaintMs: median(runs.map((r) => r.metrics.firstContentfulPaintMs)),
          largestContentfulPaintMs: median(runs.map((r) => r.metrics.largestContentfulPaintMs)),
          totalBlockingTimeMs: median(runs.map((r) => r.metrics.totalBlockingTimeMs)),
          cumulativeLayoutShift: median(runs.map((r) => r.metrics.cumulativeLayoutShift)),
          speedIndexMs: median(runs.map((r) => r.metrics.speedIndexMs)),
          timeToInteractiveMs: median(runs.map((r) => r.metrics.timeToInteractiveMs)),
        },
      },
    }
    writeFileSync(`${OUT}/resumen_${preset}.json`, JSON.stringify(summary.presets[preset], null, 2), 'utf8')
  }
  writeFileSync(`${OUT}/resumen_lighthouse.json`, JSON.stringify(summary, null, 2), 'utf8')
  console.log(JSON.stringify(summary.presets, null, 2))
} catch (error) {
  console.error(error)
  writeFileSync(`${OUT}/error.json`, JSON.stringify({ message: error.message, serverLog: serverLog.join('') }, null, 2), 'utf8')
  process.exitCode = 1
} finally {
  try {
    if (process.platform === 'win32' && server.pid) spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
    else server.kill()
  } catch {}
}
