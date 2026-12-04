import type { LocationPoint } from '@/types'

/** Distancia aproximada en kilómetros entre dos coordenadas (haversine). */
export function haversineKm(
  a: Pick<LocationPoint, 'lat' | 'lng'>,
  b: Pick<LocationPoint, 'lat' | 'lng'>,
): number {
  const EARTH_RADIUS_KM = 6371
  const toRad = (value: number) => (value * Math.PI) / 180

  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Distancia simulada de recorrido urbano: aplica un factor de 1.25 sobre la línea recta. */
export function routeDistanceKm(
  a: Pick<LocationPoint, 'lat' | 'lng'>,
  b: Pick<LocationPoint, 'lat' | 'lng'>,
): number {
  return Math.max(0.6, Math.round(haversineKm(a, b) * 1.25 * 10) / 10)
}

export function interpolatePoint(
  a: Pick<LocationPoint, 'lat' | 'lng'>,
  b: Pick<LocationPoint, 'lat' | 'lng'>,
  t: number,
): { lat: number; lng: number } {
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lng: a.lng + (b.lng - a.lng) * t,
  }
}

/**
 * Punto intermedio de una polilínea `[lat, lng]` según un progreso de 0 a 1.
 * Recorre los segmentos reales de la ruta para que el auto siga las calles en
 * lugar de cortar en línea recta entre origen y destino.
 */
export function pointAlongPath(
  path: Array<[number, number]>,
  t: number,
): { lat: number; lng: number } | null {
  if (path.length === 0) return null
  if (path.length === 1) return { lat: path[0][0], lng: path[0][1] }

  const clamped = Math.min(1, Math.max(0, t))
  const segmentLengths: number[] = []
  let total = 0

  for (let index = 1; index < path.length; index += 1) {
    const length = haversineKm(
      { lat: path[index - 1][0], lng: path[index - 1][1] },
      { lat: path[index][0], lng: path[index][1] },
    )
    segmentLengths.push(length)
    total += length
  }

  if (total === 0) return { lat: path[0][0], lng: path[0][1] }

  let remaining = clamped * total
  for (let index = 0; index < segmentLengths.length; index += 1) {
    const length = segmentLengths[index]
    const isLast = index === segmentLengths.length - 1
    if (remaining <= length || isLast) {
      const ratio = length === 0 ? 0 : Math.min(1, remaining / length)
      return {
        lat: path[index][0] + (path[index + 1][0] - path[index][0]) * ratio,
        lng: path[index][1] + (path[index + 1][1] - path[index][1]) * ratio,
      }
    }
    remaining -= length
  }

  const last = path[path.length - 1]
  return { lat: last[0], lng: last[1] }
}
