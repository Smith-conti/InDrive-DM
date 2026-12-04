import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { MapPinOff, RefreshCw } from 'lucide-react'
import { CUSCO_CENTER, getLocation } from '@/data/locations'
import { fetchStreetRoute } from '@/services/routing'
import { pointAlongPath } from '@/utils/geo'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

type RouteStatus = 'idle' | 'loading' | 'streets' | 'fallback'

interface MapViewProps {
  originId?: string
  destinationId?: string
  /** Progreso de 0 a 1 del auto dentro de la etapa actual. */
  driverProgress?: number | null
  /** Etapa que determina cómo se interpreta el progreso del auto. */
  driverStage?: 'arriving' | 'arrived' | 'in_trip' | null
  className?: string
  label?: string
}

function MapCleanup() {
  const map = useMap()

  useEffect(() => {
    const stop = () => {
      // Evita animaciones pendientes de Leaflet cuando el mapa se desmonta al
      // cambiar de ruta; de lo contrario puede fallar al acceder al contenedor.
      try {
        map.stop()
      } catch {
        // El contenedor ya fue retirado del DOM.
      }
    }

    window.addEventListener('pagehide', stop)
    return () => {
      window.removeEventListener('pagehide', stop)
      stop()
    }
  }, [map])

  return null
}

function MapFocus({ points }: { points: Array<[number, number]> }) {
  const map = useMap()
  const key = points.map((point) => point.join(',')).join('|')

  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView(points[0], 14, { animate: false })
      return
    }
    map.fitBounds(L.latLngBounds(points), {
      padding: [32, 32],
      maxZoom: 15,
      animate: false,
    })
    // `key` resume los puntos; evita repetir el encuadre en cada render.
  }, [key, map, points])

  return null
}

export function MapView({
  originId,
  destinationId,
  driverProgress,
  driverStage,
  className,
  label = 'Mapa de la ruta en Cusco',
}: MapViewProps) {
  const [mapFailed, setMapFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [streetRoute, setStreetRoute] = useState<Array<[number, number]> | null>(null)
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('idle')
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const origin = originId ? getLocation(originId) : undefined
  const destination = destinationId ? getLocation(destinationId) : undefined

  useEffect(() => {
    if (!origin || !destination || origin.id === destination.id) {
      setStreetRoute(null)
      setRouteStatus('idle')
      return
    }

    if (!online) {
      setStreetRoute(null)
      setRouteStatus('fallback')
      return
    }

    const controller = new AbortController()
    let active = true
    setStreetRoute(null)
    setRouteStatus('loading')

    fetchStreetRoute(origin, destination, controller.signal).then((route) => {
      if (!active) return
      if (route) {
        setStreetRoute(route.coordinates)
        setRouteStatus('streets')
      } else {
        setStreetRoute(null)
        setRouteStatus('fallback')
      }
    })

    return () => {
      active = false
      controller.abort()
    }
  }, [destination, online, origin])

  const icons = useMemo(
    () => ({
      origin: L.divIcon({
        className: '',
        html: '<div class="map-pin" role="img" aria-label="Origen">A</div>',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      }),
      destination: L.divIcon({
        className: '',
        html: '<div class="map-pin map-pin--destination" role="img" aria-label="Destino">B</div>',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      }),
      driver: L.divIcon({
        className: '',
        html: '<div class="map-pin map-pin--driver" role="img" aria-label="Conductor">C</div>',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      }),
    }),
    [],
  )

  const points = useMemo(() => {
    const list: Array<[number, number]> = []
    if (origin) list.push([origin.lat, origin.lng])
    if (destination) list.push([destination.lat, destination.lng])
    return list
  }, [destination, origin])

  const straightRoute = useMemo<Array<[number, number]>>(
    () =>
      origin && destination
        ? [
            [origin.lat, origin.lng],
            [destination.lat, destination.lng],
          ]
        : [],
    [destination, origin],
  )

  const routeGeometry = streetRoute ?? straightRoute

  const driverT = useMemo(() => {
    if (driverProgress == null || !driverStage) return null
    const clamped = Math.min(1, Math.max(0, driverProgress))
    if (driverStage === 'arriving') return 0.14 * (1 - clamped)
    if (driverStage === 'arrived') return 0
    if (driverStage === 'in_trip') return clamped
    return null
  }, [driverProgress, driverStage])

  const driverPoint = useMemo(
    () => (driverT == null ? null : pointAlongPath(routeGeometry, driverT)),
    [driverT, routeGeometry],
  )

  const driverTitle =
    driverStage === 'arriving'
      ? 'Conductor en camino'
      : driverStage === 'arrived'
        ? 'Conductor en el punto de recogida'
        : 'Viaje en curso'

  const focusPoints = useMemo(
    () => (streetRoute && streetRoute.length >= 2 ? streetRoute : points),
    [points, streetRoute],
  )

  const unavailable = mapFailed || !online

  if (unavailable) {
    return (
      <div
        className={cn(
          'relative flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-surface2 p-4',
          className,
        )}
        role="group"
        aria-label={label}
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-ink">
            <MapPinOff aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">Mapa no disponible</p>
            <p className="mt-1 text-sm leading-snug text-muted">
              {online
                ? 'No se pudieron cargar las teselas o el trazado de OpenStreetMap. La simulación continúa con las ubicaciones de Cusco.'
                : 'Sin conexión a internet. La simulación continúa con las ubicaciones de Cusco.'}
            </p>
          </div>
        </div>

        {origin && destination && (
          <div className="my-3 rounded-xl border border-ink/10 bg-white p-3 text-sm">
            <p className="font-semibold text-ink">{origin.name}</p>
            <p className="my-1 text-xs text-muted" aria-hidden="true">
              ↓ ruta simulada ↓
            </p>
            <p className="font-semibold text-ink">{destination.name}</p>
          </div>
        )}

        <Button
          size="sm"
          variant="outline"
          className="self-start"
          onClick={() => {
            setMapFailed(false)
            setAttempt((current) => current + 1)
          }}
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Reintentar mapa
        </Button>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-ink/10 bg-surface2',
        className,
      )}
      role="group"
      aria-label={label}
    >
      <MapContainer
        center={[CUSCO_CENTER.lat, CUSCO_CENTER.lng]}
        zoom={13}
        scrollWheelZoom
        zoomAnimation={false}
        fadeAnimation={false}
        markerZoomAnimation={false}
        className="h-full w-full"
      >
        <TileLayer
          key={attempt}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{ tileerror: () => setMapFailed(true) }}
        />

        {routeGeometry.length >= 2 && (
          <>
            <Polyline
              positions={routeGeometry}
              smoothFactor={0}
              pathOptions={{
                color: '#A7E92F',
                weight: 9,
                opacity: routeStatus === 'streets' ? 0.5 : 0.3,
                dashArray: routeStatus === 'streets' ? undefined : '1 12',
                lineCap: 'round',
              }}
            />
            <Polyline
              positions={routeGeometry}
              smoothFactor={0}
              pathOptions={{
                color: '#202124',
                weight: 3.5,
                opacity: routeStatus === 'streets' ? 0.9 : 0.55,
                dashArray: routeStatus === 'streets' ? undefined : '7 10',
                lineCap: 'round',
              }}
            />
          </>
        )}

        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={icons.origin} title={`Origen: ${origin.name}`} />
        )}
        {destination && (
          <Marker
            position={[destination.lat, destination.lng]}
            icon={icons.destination}
            title={`Destino: ${destination.name}`}
          />
        )}
        {driverPoint && (
          <Marker
            position={[driverPoint.lat, driverPoint.lng]}
            icon={icons.driver}
            title={driverTitle}
          />
        )}

        <MapFocus points={focusPoints} />
        <MapCleanup />
      </MapContainer>

      <span className="pointer-events-none absolute left-3 top-3 z-[500] rounded-full border border-ink/10 bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
        Cusco, Perú · mapa simulado
      </span>

      {routeStatus !== 'idle' && (
        <span className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-full border border-ink/10 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm">
          {routeStatus === 'streets'
            ? 'Ruta por calles'
            : routeStatus === 'loading'
              ? 'Trazando ruta…'
              : 'Ruta aproximada'}
        </span>
      )}
    </div>
  )
}
