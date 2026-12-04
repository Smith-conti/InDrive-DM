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
