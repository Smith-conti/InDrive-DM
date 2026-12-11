const FONT = "'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function header(title, subtitle, width) {
  return `
  <text x="32" y="38" font-family="${FONT}" font-size="20" font-weight="700" fill="#202124">${esc(title)}</text>
  <text x="32" y="62" font-family="${FONT}" font-size="12.5" fill="#5B616E">${esc(subtitle)}</text>
  <line x1="32" y1="76" x2="${width - 32}" y2="76" stroke="#E5E7EB" stroke-width="1"/>`
}

function footnote(text, width, height) {
  return `<text x="32" y="${height - 18}" font-family="${FONT}" font-size="11" fill="#5B616E">${esc(text)}</text>
  <text x="${width - 32}" y="${height - 18}" text-anchor="end" font-family="${FONT}" font-size="10" fill="#8C909A">Auditoría S15 · InDrive-DM</text>`
}

export function svgOpen(width, height, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(label)}">
  <rect width="${width}" height="${height}" fill="#FFFFFF"/>`
}

export function barChartH({
  title,
  subtitle,
  data,
  max,
  width = 1100,
  rowHeight = 30,
  left = 280,
  right = 110,
  unit = '',
  footnote: note = '',
  color = '#A7E92F',
}) {
  const top = 96
  const height = top + data.length * rowHeight + 74
  const plotWidth = width - left - right
  const maxValue = max ?? Math.max(...data.map((d) => d.value), 1)
  const lines = []
  for (let i = 0; i <= 4; i += 1) {
    const x = left + (plotWidth * i) / 4
    lines.push(
      `<line x1="${x}" y1="${top - 6}" x2="${x}" y2="${top + data.length * rowHeight}" stroke="#EEF0F2" stroke-width="1"/>`,
    )
    lines.push(
      `<text x="${x}" y="${top + data.length * rowHeight + 18}" text-anchor="middle" font-family="${FONT}" font-size="10" fill="#8C909A">${esc(
        `${Math.round((maxValue * i) / 4)}${unit}`,
      )}</text>`,
    )
  }
  const bars = data.map((d, index) => {
    const y = top + index * rowHeight
    const barWidth = Math.max(2, (d.value / maxValue) * plotWidth)
    return `
    <text x="${left - 12}" y="${y + rowHeight / 2 + 4}" text-anchor="end" font-family="${FONT}" font-size="12" fill="#202124">${esc(d.label)}</text>
    <rect x="${left}" y="${y + 5}" width="${barWidth}" height="${rowHeight - 12}" rx="3" fill="${d.color ?? color}"/>
    <text x="${left + barWidth + 8}" y="${y + rowHeight / 2 + 4}" font-family="${FONT}" font-size="11.5" font-weight="600" fill="#202124">${esc(d.display ?? `${d.value}${unit}`)}</text>`
  })
  return `${svgOpen(width, height, title)}
  ${header(title, subtitle, width)}
  ${lines.join('')}
  ${bars.join('')}
  ${footnote(note, width, height)}
</svg>`
}

export function barChartV({
  title,
  subtitle,
  groups,
  max = 100,
  width = 1100,
  height = 460,
  unit = '',
  legend,
  footnote: note = '',
}) {
  const left = 70
  const right = 40
  const top = legend ? 124 : 110
  const bottom = 96
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const slot = plotWidth / groups.length
  const barCount = groups[0].values.length
  const barWidth = Math.min(56, (slot * 0.62) / barCount)
  const grid = []
  for (let i = 0; i <= 4; i += 1) {
    const y = top + plotHeight - (plotHeight * i) / 4
    grid.push(`<line x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" stroke="#EEF0F2" stroke-width="1"/>`)
    grid.push(
      `<text x="${left - 10}" y="${y + 4}" text-anchor="end" font-family="${FONT}" font-size="10" fill="#8C909A">${esc(`${(max * i) / 4}${unit}`)}</text>`,
    )
  }
  const bars = groups.map((group, gi) => {
    const center = left + slot * gi + slot / 2
    const totalWidth = barWidth * barCount + 8 * (barCount - 1)
    const start = center - totalWidth / 2
    const parts = group.values.map((value, vi) => {
      const barHeight = (value / max) * plotHeight
      const x = start + vi * (barWidth + 8)
      const y = top + plotHeight - barHeight
      return `<rect x="${x}" y="${y}" width="${barWidth}" height="${Math.max(1, barHeight)}" rx="4" fill="${group.colors[vi]}"/>
      <text x="${x + barWidth / 2}" y="${y - 6}" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="600" fill="#202124">${esc(group.display?.[vi] ?? value)}</text>`
    })
    return `${parts.join('')}
    <text x="${center}" y="${top + plotHeight + 22}" text-anchor="middle" font-family="${FONT}" font-size="12" fill="#202124">${esc(group.label)}</text>`
  })
  const legendItems = (legend ?? []).map((item, index) => {
    const x = 32 + index * 210
    const y = 100
    return `<rect x="${x}" y="${y - 9}" width="12" height="12" rx="2" fill="${item.color}"/>
    <text x="${x + 18}" y="${y + 1}" font-family="${FONT}" font-size="11" fill="#5B616E">${esc(item.label)}</text>`
  })
  return `${svgOpen(width, height, title)}
  ${header(title, subtitle, width)}
  ${legend ? legendItems.join('') : ''}
  ${grid.join('')}
  ${bars.join('')}
  ${footnote(note, width, height)}
</svg>`
}

export function stackedBar({
  title,
  subtitle,
  rows,
  legend,
  width = 1100,
  height = 320,
  footnote: note = '',
  max,
  unitLabel = 'líneas',
}) {
  const left = 170
  const right = 60
  const top = 130
  const plotWidth = width - left - right
  const maxValue = max ?? Math.max(...rows.map((r) => r.segments.reduce((s, x) => s + x.value, 0)), 1)
  const rowHeight = 46
  const body = rows.map((row, index) => {
    const y = top + index * rowHeight
    let cursor = left
    const segments = row.segments.map((segment) => {
      const segWidth = (segment.value / maxValue) * plotWidth
      const el = `<rect x="${cursor}" y="${y}" width="${Math.max(0, segWidth)}" height="28" fill="${segment.color}">
        <title>${esc(`${segment.label}: ${segment.value}`)}</title>
      </rect>
      <text x="${cursor + segWidth / 2}" y="${y + 19}" text-anchor="middle" font-family="${FONT}" font-size="10.5" fill="#202124">${esc(
        segWidth > 40 ? segment.value : '',
      )}</text>`
      cursor += segWidth
      return el
    })
    const total = row.segments.reduce((s, x) => s + x.value, 0)
    return `<text x="${left - 12}" y="${y + 19}" text-anchor="end" font-family="${FONT}" font-size="12" fill="#202124">${esc(row.label)}</text>
    ${segments.join('')}
    <text x="${cursor + 10}" y="${y + 19}" font-family="${FONT}" font-size="11" font-weight="600" fill="#202124">${esc(`${total} ${unitLabel}`)}</text>`
  })
  const legendItems = legend.map((item, index) => {
    const x = 32 + index * 190
    const y = 104
    return `<rect x="${x}" y="${y - 10}" width="12" height="12" rx="2" fill="${item.color}"/>
    <text x="${x + 18}" y="${y}" font-family="${FONT}" font-size="11" fill="#5B616E">${esc(item.label)}</text>`
  })
  return `${svgOpen(width, height, title)}
  ${header(title, subtitle, width)}
  ${legendItems.join('')}
  ${body.join('')}
  ${footnote(note, width, height)}
</svg>`
}

export function matrixTable({
  title,
  subtitle,
  columns,
  rows,
  width = 1200,
  rowHeight = 30,
  columnWidths,
  footnote: note = '',
}) {
  const top = 100
  const height = top + rows.length * rowHeight + 56
  let x = 32
  const headerCells = columns.map((column, index) => {
    const cellWidth = columnWidths[index]
    const cell = `<rect x="${x}" y="${top - 26}" width="${cellWidth}" height="26" fill="#F1F3F5"/>
    <text x="${x + 8}" y="${top - 9}" font-family="${FONT}" font-size="11" font-weight="700" fill="#202124">${esc(column)}</text>`
    x += cellWidth
    return cell
  })
  const body = rows.map((row, index) => {
    let cx = 32
    const y = top + index * rowHeight
    const cells = row.cells.map((cell, ci) => {
      const cellWidth = columnWidths[ci]
      const fill = cell.fill ?? (index % 2 === 0 ? '#FFFFFF' : '#FBFCFC')
      const textColor = cell.color ?? '#202124'
      const weight = cell.bold ? 700 : 400
      const el = `<rect x="${cx}" y="${y}" width="${cellWidth}" height="${rowHeight}" fill="${fill}" stroke="#E5E7EB" stroke-width="0.5"/>
      <text x="${cx + 8}" y="${y + rowHeight / 2 + 4}" font-family="${FONT}" font-size="11" font-weight="${weight}" fill="${textColor}">${esc(cell.text)}</text>`
      cx += cellWidth
      return el
    })
    return cells.join('')
  })
  return `${svgOpen(width, height, title)}
  ${header(title, subtitle, width)}
  ${headerCells.join('')}
  ${body.join('')}
  ${footnote(note, width, height)}
</svg>`
}
