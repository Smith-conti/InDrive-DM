import { mkdirSync, readdirSync } from 'node:fs'

const dirs = [
  'auditoria-semana15',
  'auditoria-semana15/diagramas',
  'auditoria-semana15/graficos',
  'auditoria-semana15/evidencias',
  'auditoria-semana15/evidencias/capturas',
  'auditoria-semana15/evidencias/logs',
  'auditoria-semana15/evidencias/lighthouse',
  'auditoria-semana15/evidencias/accesibilidad',
  'auditoria-semana15/evidencias/cobertura',
  'auditoria-semana15/scripts',
]

for (const dir of dirs) mkdirSync(dir, { recursive: true })
console.log(readdirSync('auditoria-semana15').join('\n'))
