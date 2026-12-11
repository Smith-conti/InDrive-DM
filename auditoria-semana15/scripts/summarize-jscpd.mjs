import { readFileSync, writeFileSync } from 'node:fs'

const report = JSON.parse(
  readFileSync('auditoria-semana15/evidencias/logs/jscpd/jscpd-report.json', 'utf8'),
)

const summary = {
  detectionDate: report.statistics.detectionDate,
  total: report.statistics.total,
  formats: Object.fromEntries(
    Object.entries(report.statistics.formats ?? {}).map(([format, value]) => [
      format,
      { total: value.total, sources: Object.keys(value.sources ?? {}).length },
    ]),
  ),
  clones: (report.duplicates ?? []).map((clone) => ({
    format: clone.format,
    lines: clone.lines,
    tokens: clone.tokens,
    first: `${clone.firstFile.name}:${clone.firstFile.start}-${clone.firstFile.end}`,
    second: `${clone.secondFile.name}:${clone.secondFile.start}-${clone.secondFile.end}`,
  })),
}

writeFileSync(
  'auditoria-semana15/evidencias/logs/jscpd/resumen.json',
  JSON.stringify(summary, null, 2),
  'utf8',
)
console.log(JSON.stringify(summary, null, 2))
