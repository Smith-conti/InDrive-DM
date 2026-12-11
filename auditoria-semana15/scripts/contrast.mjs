import { writeFileSync } from 'node:fs'

const hexToRgb = (hex) => {
  const value = hex.replace('#', '')
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

const rgbToHex = (rgb) =>
  `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('').toUpperCase()}`

const composite = (fgHex, alpha, bgHex) => {
  const fg = hexToRgb(fgHex)
  const bg = hexToRgb(bgHex)
  return rgbToHex(fg.map((channel, index) => alpha * channel + (1 - alpha) * bg[index]))
}

const channelLuminance = (channel) => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex)
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  )
}

const contrast = (fgHex, bgHex) => {
  const l1 = luminance(fgHex)
  const l2 = luminance(bgHex)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

const TOKENS = {
  brand: '#A7E92F',
  brandStrong: '#8FD11D',
  ink: '#202124',
  white: '#FFFFFF',
  surface2: '#F1F3F5',
  danger: '#DC2626',
  dangerStrong: '#B91C1C',
  muted: '#5B616E',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  info: '#1D4ED8',
  infoBg: '#DBEAFE',
  success: '#15803D',
  successBg: '#DCFCE7',
  chartGreen: '#4D7C0F',
}

const t = TOKENS

const pairs = [
  {
    id: 'C-01',
    component: 'Texto principal sobre tarjeta',
    fg: t.ink,
    bg: t.white,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-02',
    component: 'Texto principal sobre fondo general',
    fg: t.ink,
    bg: t.surface2,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-03',
    component: 'Texto secundario sobre tarjeta',
    fg: t.muted,
    bg: t.white,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-04',
    component: 'Texto secundario sobre fondo general / badge neutral',
    fg: t.muted,
    bg: t.surface2,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-05',
    component: 'Botón primario (marca)',
    fg: t.ink,
    bg: t.brand,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-06',
    component: 'Botón primario en hover/active',
    fg: t.ink,
    bg: t.brandStrong,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-07',
    component: 'Botón secundario oscuro',
    fg: t.white,
    bg: t.ink,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-08',
    component: 'Botón destructivo',
    fg: t.white,
    bg: t.danger,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-09',
    component: 'Botón destructivo en hover',
    fg: t.white,
    bg: t.dangerStrong,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-10',
    component: 'Alerta de advertencia / incidencias abiertas',
    fg: t.warning,
    bg: t.warningBg,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-11',
    component: 'Alerta informativa / badge info',
    fg: t.info,
    bg: t.infoBg,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-12',
    component: 'Estado de éxito / badge success',
    fg: t.success,
    bg: t.successBg,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-13',
    component: 'Badge de peligro (texto danger-strong sobre danger/10)',
    fg: t.dangerStrong,
    bg: composite(t.danger, 0.1, t.white),
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-14',
    component: 'Badge de marca (texto ink sobre brand/25)',
    fg: t.ink,
    bg: composite(t.brand, 0.25, t.white),
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-15',
    component: 'Enlace informativo sobre blanco',
    fg: t.info,
    bg: t.white,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-16',
    component: 'Subtítulo de búsqueda (blanco/70 sobre ink)',
    fg: composite(t.white, 0.7, t.ink),
    bg: t.ink,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-17',
    component: 'Etiquetas de búsqueda (blanco/60 sobre blanco/10 sobre ink)',
    fg: composite(t.white, 0.6, composite(t.white, 0.1, t.ink)),
    bg: composite(t.white, 0.1, t.ink),
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-18',
    component: 'Placeholder de campos (muted/70 sobre blanco)',
    fg: composite(t.muted, 0.7, t.white),
    bg: t.white,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-19',
    component: 'Botón outline de cancelación (danger-strong sobre blanco)',
    fg: t.dangerStrong,
    bg: t.white,
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-20',
    component: 'Navegación activa del pasajero (ink sobre brand/30)',
    fg: t.ink,
    bg: composite(t.brand, 0.3, t.white),
    threshold: 4.5,
    kind: 'Texto normal',
    usage: 'Real',
  },
  {
    id: 'C-21',
    component: 'Estrella seleccionada (brand-strong sobre blanco)',
    fg: t.brandStrong,
    bg: t.white,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-22',
    component: 'Estrella vacía (ink/25 sobre blanco)',
    fg: composite(t.ink, 0.25, t.white),
    bg: t.white,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-23',
    component: 'Indicador de foco (outline ink sobre blanco)',
    fg: t.ink,
    bg: t.white,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-24',
    component: 'Indicador de foco sobre fondo oscuro (brand sobre ink)',
    fg: t.brand,
    bg: t.ink,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-25',
    component: 'Pin del mapa (ink sobre brand)',
    fg: t.ink,
    bg: t.brand,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-26',
    component: 'Serie de gráfico "pendiente" (#B45309 sobre blanco)',
    fg: t.warning,
    bg: t.white,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-27',
    component: 'Serie de gráfico "confirmado" (#1D4ED8 sobre blanco)',
    fg: t.info,
    bg: t.white,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-28',
    component: 'Serie de gráfico "finalizado" (#4D7C0F sobre blanco)',
    fg: t.chartGreen,
    bg: t.white,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-29',
    component: 'Serie de gráfico "cancelado" (#DC2626 sobre blanco)',
    fg: t.danger,
    bg: t.white,
    threshold: 3,
    kind: 'Componente gráfico / estado',
    usage: 'Real',
  },
  {
    id: 'C-30',
    component: 'Botón primario deshabilitado (opacidad 50 % sobre blanco)',
    fg: composite(t.ink, 0.5, t.white),
    bg: composite(t.brand, 0.5, t.white),
    threshold: 4.5,
    kind: 'Texto normal (excepción WCAG 1.4.3)',
    usage: 'Teórico/excepción',
  },
  {
    id: 'C-31',
    component: 'Icono decorativo brand-strong sobre blanco',
    fg: t.brandStrong,
    bg: t.white,
    threshold: 3,
    kind: 'Icono decorativo (no requiere contraste)',
    usage: 'No aplica',
  },
]

const results = pairs.map((pair) => {
  const ratio = contrast(pair.fg, pair.bg)
  const rounded = Math.round(ratio * 100) / 100
  let status
  if (pair.usage === 'No aplica') status = 'No aplica'
  else if (pair.usage === 'Teórico/excepción') status = 'No aplica (excepción)'
  else status = rounded >= pair.threshold ? 'Cumple' : 'No cumple'
  return {
    id: pair.id,
    component: pair.component,
    fg: pair.fg,
    bg: pair.bg,
    threshold: pair.threshold,
    ratio: rounded,
    status,
    kind: pair.kind,
    usage: pair.usage,
  }
})

const csvHeader = [
  'ID',
  'Componente',
  'Color texto',
  'Color fondo',
  'Contraste',
  'Umbral',
  'Resultado',
  'Tipo',
  'Uso',
]
const csv = [
  csvHeader.join(','),
  ...results.map((item) =>
    [
      item.id,
      `"${item.component}"`,
      item.fg,
      item.bg,
      item.ratio.toFixed(2),
      item.threshold.toFixed(1),
      item.status,
      `"${item.kind}"`,
      item.usage,
    ].join(','),
  ),
].join('\n')

writeFileSync('auditoria-semana15/evidencias/logs/contraste.csv', `${csv}\n`, 'utf8')
writeFileSync(
  'auditoria-semana15/evidencias/logs/contraste.json',
  JSON.stringify({ generatedAt: new Date().toISOString(), formula: 'WCAG 2.x relative luminance', tokens: t, results }, null, 2),
  'utf8',
)

const real = results.filter((item) => item.usage === 'Real')
const failures = real.filter((item) => item.status === 'No cumple')
console.log(JSON.stringify({ evaluated: results.length, real: real.length, failures, all: results }, null, 2))
