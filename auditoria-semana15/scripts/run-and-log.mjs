import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

// Uso: node run-and-log.mjs <comando> [args...] <ruta-log>
// Se evita `shell: true` para que los argumentos con espacios no dependan del
// interprete de turno. En Windows npm/npx se resuelven como .cmd.
const argv = process.argv.slice(2)
if (argv.length < 2) {
  console.error('Uso: node run-and-log.mjs <comando> [args...] <ruta-log>')
  process.exit(2)
}

const logPath = argv[argv.length - 1]
const rawCommand = argv[0]
const args = argv.slice(1, -1)
const isWindows = process.platform === 'win32'
const command =
  isWindows && (rawCommand === 'npm' || rawCommand === 'npx')
    ? `${rawCommand}.cmd`
    : rawCommand

mkdirSync(dirname(logPath), { recursive: true })

const startedAt = new Date()
const started = performance.now()
const result = spawnSync(command, args, {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
  shell: true,
  env: { ...process.env, CI: '1' },
})
const durationMs = Math.round(performance.now() - started)
const finishedAt = new Date()

const renderedCommand = [rawCommand, ...args].join(' ')
const header = [
  `# Comando: ${renderedCommand}`,
  `# Inicio: ${startedAt.toISOString()}`,
  `# Fin: ${finishedAt.toISOString()}`,
  `# Duracion: ${durationMs} ms`,
  `# Codigo de salida: ${result.status ?? 'null'} (signal: ${result.signal ?? 'ninguna'})`,
  result.error ? `# Error de ejecucion: ${result.error.message}` : '',
  '',
].join('\n')

const body = `${header}--- STDOUT ---\n${result.stdout ?? ''}\n--- STDERR ---\n${result.stderr ?? ''}\n`
writeFileSync(logPath, body, 'utf8')

console.log(header)
console.log(`Log guardado en: ${logPath}`)
console.log('--- ultimas lineas ---')
console.log(
  `${result.stdout ?? ''}${result.stderr ?? ''}`
    .trim()
    .split('\n')
    .slice(-40)
    .join('\n'),
)
process.exit(result.status ?? 1)
