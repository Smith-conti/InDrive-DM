import type { LocationPoint } from '@/types'

export interface StreetRoute {
  /** Coordenadas en orden Leaflet: [lat, lng]. */
  coordinates: Array<[number, number]>
  distanceKm: number
}

interface OsrmResponse {
  code?: string
  routes?: Array<{
    distance?: number
    geometry?: {
      coordinates?: Array<[number, number]>
    }
  }>
}

const OSRM_ENDPOINT = 'https://router.project-osrm.org/route/v1/driving'
const REQUEST_TIMEOUT_MS = 6500
const CACHE_LIMIT = 60
const routeCache = new Map<string, StreetRoute>()

function cacheKey(
  origin: Pick<LocationPoint, 'lat' | 'lng'>,
  destination: Pick<LocationPoint, 'lat' | 'lng'>,
): string {
  const format = (value: number) => value.toFixed(5)
  return `${format(origin.lat)},${format(origin.lng)};${format(destination.lat)},${format(destination.lng)}`
}

/**
 * Obtiene un trazado que sigue las calles de OpenStreetMap mediante el servicio
 * público de OSRM. Devuelve `null` si no hay red, el servicio falla o la ruta
 * no existe; en ese caso el mapa dibuja una línea aproximada.
 *
 * Las rutas se cachean por par de coordenadas para evitar peticiones repetidas
 * al cambiar de pantalla o volver al mismo trayecto.
 */
export async function fetchStreetRoute(
  origin: Pick<LocationPoint, 'lat' | 'lng'>,
  destination: Pick<LocationPoint, 'lat' | 'lng'>,
  signal?: AbortSignal,
): Promise<StreetRoute | null> {
  const key = cacheKey(origin, destination)
  const cached = routeCache.get(key)
  if (cached) return cached

  const controller = new AbortController()
  const abortFromCaller = () => controller.abort()
  if (signal?.aborted) controller.abort()
  signal?.addEventListener('abort', abortFromCaller)
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const url =
      `${OSRM_ENDPOINT}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}` +
      '?overview=full&geometries=geojson&alternatives=false&steps=false'

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) return null

    const data = (await response.json()) as OsrmResponse
    const route = data.routes?.[0]
    const coordinates = route?.geometry?.coordinates
    if (
      data.code !== 'Ok' ||
      !Array.isArray(coordinates) ||
      coordinates.length < 2
    ) {
      return null
    }

    const result: StreetRoute = {
      coordinates: coordinates.map(([lng, lat]) => [lat, lng] as [number, number]),
      distanceKm:
        typeof route?.distance === 'number' ? route.distance / 1000 : 0,
    }

    if (routeCache.size >= CACHE_LIMIT) {
      const oldestKey = routeCache.keys().next().value
      if (oldestKey) routeCache.delete(oldestKey)
    }
    routeCache.set(key, result)
    return result
  } catch {
    // Sin conexión, timeout, CORS o respuesta inválida: se usa el fallback.
    return null
  } finally {
    window.clearTimeout(timeout)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}

export function clearRouteCache(): void {
  routeCache.clear()
}
