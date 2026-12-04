import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { getLocation } from '@/data/locations'
import { buildSeed } from '@/data/seed'
import { useToast } from '@/context/ToastContext'
import {
  clearFlow,
  loadAdminSeenRequests,
  loadDrivers,
  loadFlow,
  loadIncidents,
  loadSettings,
  loadTrips,
  saveAdminSeenRequests,
  saveDrivers,
  saveFlow,
  saveIncidents,
  saveSettings,
  saveTrips,
  STORAGE_KEYS,
} from '@/services/storage'
import type {
  AppData,
  Driver,
  FlowRequest,
  FlowState,
  Incident,
  IncidentStatus,
  IncidentType,
  PaymentMethod,
  Settings,
  Trip,
} from '@/types'
import { clampFare } from '@/utils/fare'
import { formatPEN } from '@/utils/format'
import { nextIncidentCode, nextTripCode, uid } from '@/utils/id'
import { generateOffers } from '@/utils/offers'
import { routeDistanceKm } from '@/utils/geo'
import { STAGE_DURATION_MS, resumeStageStartedAt } from '@/utils/flow'

export const IDLE_FLOW: FlowState = { status: 'idle', offers: [], revealed: 0 }

interface PublishRequestInput {
  originId: string
  destinationId: string
  fare: number
  paymentMethod: PaymentMethod
}

interface AppContextValue {
  trips: Trip[]
  drivers: Driver[]
  incidents: Incident[]
  flow: FlowState
  activeTrip: Trip | null
  settings: Settings
  publishRequest: (input: PublishRequestInput) => void
  cancelSearch: (reason: string) => void
  acceptOffer: (offerId: string) => void
  rejectOffer: (offerId: string) => void
  requestMoreOffers: () => void
  updateFare: (fare: number) => void
  advanceStage: () => void
  cancelTrip: (reason: string) => void
  rateTrip: (rating: number, comment?: string) => void
  finishFlow: () => void
  resetDemo: () => void
  setDriverAvailability: (driverId: string, available: boolean) => void
  createIncident: (input: {
    type: IncidentType
    tripId: string | null
    description: string
  }) => Incident | null
  updateIncidentStatus: (
    incidentId: string,
    status: IncidentStatus,
    resolution?: string,
  ) => void
  cancelTripByAdmin: (tripId: string, reason: string) => void
  setReduceMotion: (value: boolean) => void
  setAutoAdvance: (value: boolean) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider')
  return context
}

function buildIncident(
  incidents: Incident[],
  type: IncidentType,
  tripId: string | null,
  description: string,
): Incident {
  const now = new Date().toISOString()
  return {
    id: uid('incident'),
    code: nextIncidentCode(incidents),
    tripId,
    type,
    description,
    status: 'pendiente',
    createdAt: now,
    updatedAt: now,
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { push } = useToast()

  // Hidrata cada colección por separado: si una clave falta o está corrupta se
  // usa el seed solo para esa colección, sin descartar los datos válidos de las
  // demás. Así una pestaña nueva no borra el progreso ya guardado.
  const [initial] = useState(() => {
    const seeded = buildSeed()
    const storedTrips = loadTrips()
    const storedDrivers = loadDrivers()
    const storedIncidents = loadIncidents()

    return {
      data: {
        trips: storedTrips ?? seeded.trips,
        drivers: storedDrivers ?? seeded.drivers,
        incidents: storedIncidents ?? seeded.incidents,
      } satisfies AppData,
      missing: {
        trips: storedTrips === null,
        drivers: storedDrivers === null,
        incidents: storedIncidents === null,
      },
    }
  })
  const initialData = initial.data

  const [trips, setTrips] = useState<Trip[]>(initialData.trips)
  const [drivers, setDrivers] = useState<Driver[]>(initialData.drivers)
  const [incidents, setIncidents] = useState<Incident[]>(initialData.incidents)
  const [flow, setFlow] = useState<FlowState>(() => {
    const stored = loadFlow() ?? IDLE_FLOW
    if (stored.status !== 'confirmed' || !stored.stage) return stored
    // Los flujos guardados antes de la simulación automática no tienen marca de
    // inicio; se normalizan para que el recorrido continúe al recargar.
    return {
      ...stored,
      autoAdvance: stored.autoAdvance ?? true,
      stageStartedAt: stored.stageStartedAt ?? new Date().toISOString(),
    }
  })
  const [settings, setSettings] = useState<Settings>(() => loadSettings())

  // Repone en disco las colecciones que faltaban al abrir la app. Se comprueba
  // de nuevo que la clave siga ausente para no pisar lo que otra pestaña haya
  // guardado entre el montaje y este efecto.
  useEffect(() => {
    if (initial.missing.trips && loadTrips() === null) saveTrips(initialData.trips)
    if (initial.missing.drivers && loadDrivers() === null) saveDrivers(initialData.drivers)
    if (initial.missing.incidents && loadIncidents() === null) {
      saveIncidents(initialData.incidents)
    }
  }, [initial, initialData])

  // Marca como vistas las solicitudes que ya existían al abrir la app. Así, una
  // solicitud creada después desde el módulo del pasajero se reconoce como
  // nueva en el panel administrativo, aunque el operador aún no lo haya abierto.
  useEffect(() => {
    if (loadAdminSeenRequests() !== null) return
    saveAdminSeenRequests(initialData.trips.map((trip) => trip.id))
  }, [initialData])

  // Solo se escribe cuando el estado cambia respecto de lo cargado. Así una
  // pestaña recién abierta no sobrescribe con datos iniciales obsoletos los
  // cambios que otra pestaña acaba de guardar.
  const lastTrips = useRef(JSON.stringify(initialData.trips))
  const lastDrivers = useRef(JSON.stringify(initialData.drivers))
  const lastIncidents = useRef(JSON.stringify(initialData.incidents))

  useEffect(() => {
    const json = JSON.stringify(trips)
    if (json === lastTrips.current) return
    lastTrips.current = json
    saveTrips(trips)
  }, [trips])

  useEffect(() => {
    const json = JSON.stringify(drivers)
    if (json === lastDrivers.current) return
    lastDrivers.current = json
    saveDrivers(drivers)
  }, [drivers])

  useEffect(() => {
    const json = JSON.stringify(incidents)
    if (json === lastIncidents.current) return
    lastIncidents.current = json
    saveIncidents(incidents)
  }, [incidents])

  useEffect(() => {
    if (flow.status === 'idle') clearFlow()
    else saveFlow(flow)
  }, [flow])

  useEffect(() => {
    saveSettings(settings)
    document.documentElement.dataset.reduceMotion = String(settings.reduceMotion)
  }, [settings])

  // Sincroniza los datos si el demo se abre en otra pestaña.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.newValue) return
      try {
        if (event.key === STORAGE_KEYS.trips) {
          setTrips(JSON.parse(event.newValue) as Trip[])
        } else if (event.key === STORAGE_KEYS.drivers) {
          setDrivers(JSON.parse(event.newValue) as Driver[])
        } else if (event.key === STORAGE_KEYS.incidents) {
          setIncidents(JSON.parse(event.newValue) as Incident[])
        }
      } catch {
        // Si otra pestaña guardó un valor inválido, se ignora el evento.
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Si el viaje activo desaparece o el administrador lo cancela, se limpia el flujo.
  useEffect(() => {
    if (!flow.tripId) return
    const trip = trips.find((item) => item.id === flow.tripId)
    if (!trip) {
      setFlow(IDLE_FLOW)
      return
    }
    if (trip.status === 'cancelado' && flow.status !== 'idle') {
      setFlow(IDLE_FLOW)
    }
  }, [flow.tripId, flow.status, trips])

  // Revela las ofertas de forma progresiva para simular la búsqueda.
  useEffect(() => {
    if (flow.status !== 'searching' && flow.status !== 'offers') return

    if (flow.offers.length === 0) {
      if (flow.status !== 'searching') return
      const timer = setTimeout(() => {
        setFlow((current) =>
          current.status === 'searching' && current.offers.length === 0
            ? { ...current, status: 'offers' }
            : current,
        )
      }, 2600)
      return () => clearTimeout(timer)
    }

    if (flow.revealed >= flow.offers.length) return

    const delay = flow.revealed === 0 ? 1500 : 1300
    const timer = setTimeout(() => {
      setFlow((current) => {
        if (current.status !== 'searching' && current.status !== 'offers') return current
        if (current.revealed >= current.offers.length) return current
        return {
          ...current,
          revealed: current.revealed + 1,
          status: 'offers',
        }
      })
    }, delay)

    return () => clearTimeout(timer)
  }, [flow.status, flow.revealed, flow.offers.length])

  const publishRequest = useCallback(
    ({ originId, destinationId, fare, paymentMethod }: PublishRequestInput) => {
      const origin = getLocation(originId)
      const destination = getLocation(destinationId)
      if (!origin || !destination) {
        push('Selecciona un origen y un destino válidos.', 'error')
        return
      }

      const distanceKm = routeDistanceKm(origin, destination)
      const proposedFare = clampFare(fare)
      const request: FlowRequest = {
        originId,
        destinationId,
        distanceKm,
        proposedFare,
        paymentMethod,
      }

      const now = new Date().toISOString()
      const trip: Trip = {
        id: uid('trip'),
        code: nextTripCode(trips),
        passengerName: 'Pasajero demo',
        driverId: null,
        driverName: null,
        originId,
        originName: origin.name,
        destinationId,
        destinationName: destination.name,
        distanceKm,
        proposedFare,
        fare: proposedFare,
        paymentMethod,
        status: 'pendiente',
        createdAt: now,
        updatedAt: now,
      }

      const offers = generateOffers({ request, drivers, count: 3 })

      setTrips((current) => [trip, ...current])
      setFlow({ status: 'searching', tripId: trip.id, request, offers, revealed: 0 })
    },
    [drivers, push, trips],
  )

  const cancelSearch = useCallback(
    (reason: string) => {
      if (!flow.tripId) {
        setFlow(IDLE_FLOW)
        return
      }
      const now = new Date().toISOString()
      setTrips((current) =>
        current.map((trip) =>
          trip.id === flow.tripId
            ? {
                ...trip,
                status: 'cancelado',
                cancelReason: reason,
                cancelledAt: now,
                updatedAt: now,
              }
            : trip,
        ),
      )
      setFlow(IDLE_FLOW)
      push('Solicitud cancelada. Puedes intentarlo nuevamente.', 'info')
    },
    [flow.tripId, push],
  )

  const acceptOffer = useCallback(
    (offerId: string) => {
      if (!flow.tripId) return
      const offer = flow.offers.find((item) => item.id === offerId)
      if (!offer || offer.status !== 'pending') return

      const now = new Date().toISOString()
      setTrips((current) =>
        current.map((trip) =>
          trip.id === flow.tripId
            ? {
                ...trip,
                status: 'confirmado',
                driverId: offer.driverId,
                driverName: offer.driverName,
                fare: offer.price,
                updatedAt: now,
              }
            : trip,
        ),
      )
      setDrivers((current) =>
        current.map((driver) =>
          driver.id === offer.driverId ? { ...driver, available: false } : driver,
        ),
      )
      setFlow({
        ...flow,
        status: 'confirmed',
        agreedFare: offer.price,
        stage: 'arriving',
        stageStartedAt: now,
        autoAdvance: true,
        offers: flow.offers.map((item) =>
          item.id === offerId
            ? { ...item, status: 'accepted' }
            : item.status === 'pending'
              ? { ...item, status: 'rejected' }
              : item,
        ),
      })
      push(`Conductor confirmado: ${offer.driverName}.`, 'success')
    },
    [flow, push],
  )

  const rejectOffer = useCallback(
    (offerId: string) => {
      setFlow((current) => ({
        ...current,
        offers: current.offers.map((offer) =>
          offer.id === offerId && offer.status === 'pending'
            ? { ...offer, status: 'rejected' }
            : offer,
        ),
      }))
      push('Oferta rechazada. Puedes esperar nuevas propuestas.', 'info')
    },
    [push],
  )

  const requestMoreOffers = useCallback(() => {
    if (!flow.request) return
    const pendingDriverIds = flow.offers
      .filter((offer) => offer.status === 'pending')
      .map((offer) => offer.driverId)

    const newOffers = generateOffers({
      request: flow.request,
      drivers,
      count: 2,
      offset: flow.offers.length,
      excludeIds: pendingDriverIds,
    })

    if (newOffers.length === 0) {
      push('No hay más conductores disponibles con esa tarifa. Prueba subirla.', 'info')
      return
    }

    setFlow({ ...flow, offers: [...flow.offers, ...newOffers] })
    push('Buscando nuevas ofertas de conductores…', 'info')
  }, [drivers, flow, push])

  const updateFare = useCallback(
    (fare: number) => {
      if (!flow.request || !flow.tripId) return
      const proposedFare = clampFare(fare)
      const request: FlowRequest = { ...flow.request, proposedFare }
      const offers = generateOffers({ request, drivers, count: 3 })
      const now = new Date().toISOString()

      setTrips((current) =>
        current.map((trip) =>
          trip.id === flow.tripId
            ? { ...trip, proposedFare, fare: proposedFare, updatedAt: now }
            : trip,
        ),
      )
      setFlow({
        ...flow,
        status: 'searching',
        request,
        offers,
        revealed: 0,
        agreedFare: undefined,
      })
      push(`Tarifa actualizada a ${formatPEN(proposedFare)}. Buscando ofertas.`, 'info')
    },
    [drivers, flow, push],
  )

  const advanceStage = useCallback(() => {
    if (flow.status !== 'confirmed' || !flow.tripId || !flow.stage) return
    const trip = trips.find((item) => item.id === flow.tripId)
    if (!trip) return
    const now = new Date().toISOString()

    if (flow.stage === 'arriving') {
      setFlow({
        ...flow,
        stage: 'arrived',
        stageStartedAt: now,
        stagePausedAt: undefined,
      })
      push('El conductor llegó al punto de recogida.', 'info')
      return
    }

    if (flow.stage === 'arrived') {
      setTrips((current) =>
        current.map((item) =>
          item.id === flow.tripId
            ? { ...item, startedAt: now, updatedAt: now }
            : item,
        ),
      )
      setFlow({
        ...flow,
        stage: 'in_trip',
        stageStartedAt: now,
        stagePausedAt: undefined,
      })
      push('Viaje iniciado. ¡Buen viaje!', 'success')
      return
    }

    setTrips((current) =>
      current.map((item) =>
        item.id === flow.tripId
          ? {
              ...item,
              status: 'finalizado',
              completedAt: now,
              updatedAt: now,
            }
          : item,
      ),
    )
    if (trip.driverId) {
      setDrivers((current) =>
        current.map((driver) =>
          driver.id === trip.driverId
            ? { ...driver, available: true, tripsCount: driver.tripsCount + 1 }
            : driver,
        ),
      )
    }
    setFlow({ ...flow, status: 'completed', stagePausedAt: undefined })
    push('Viaje finalizado. El pago simulado se registró correctamente.', 'success')
  }, [flow, push, trips])

  // Avanza el recorrido automáticamente. La marca `stageStartedAt` permite
  // calcular el tiempo restante sin reiniciar el temporizador en cada render.
  useEffect(() => {
    if (flow.status !== 'confirmed' || !flow.stage) return
    if (flow.autoAdvance === false) return

    const startedAt = flow.stageStartedAt
      ? new Date(flow.stageStartedAt).getTime()
      : Date.now()
    const duration = STAGE_DURATION_MS[flow.stage]
    const remaining = Math.max(0, startedAt + duration - Date.now())
    const timer = setTimeout(() => advanceStage(), remaining)
    return () => clearTimeout(timer)
  }, [advanceStage, flow.autoAdvance, flow.stage, flow.stageStartedAt, flow.status])

  const cancelTrip = useCallback(
    (reason: string) => {
      if (!flow.tripId || flow.status !== 'confirmed') return
      const trip = trips.find((item) => item.id === flow.tripId)
      const now = new Date().toISOString()

      setTrips((current) =>
        current.map((item) =>
          item.id === flow.tripId
            ? {
                ...item,
                status: 'cancelado',
                cancelReason: reason,
                cancelledAt: now,
                updatedAt: now,
              }
            : item,
        ),
      )
      if (trip?.driverId) {
        setDrivers((current) =>
          current.map((driver) =>
            driver.id === trip.driverId ? { ...driver, available: true } : driver,
          ),
        )
      }

      const incident = buildIncident(
        incidents,
        'cancelacion',
        flow.tripId,
        `Cancelación del pasajero: ${reason}`,
      )
      setIncidents((current) => [incident, ...current])
      setFlow(IDLE_FLOW)
      push('Viaje cancelado. Se registró una incidencia para seguimiento.', 'info')
    },
    [flow.status, flow.tripId, incidents, push, trips],
  )

  const rateTrip = useCallback(
    (rating: number, comment?: string) => {
      if (!flow.tripId) return
      const now = new Date().toISOString()
      setTrips((current) =>
        current.map((trip) =>
          trip.id === flow.tripId
            ? {
                ...trip,
                rating,
                ratingComment: comment?.trim() || undefined,
                updatedAt: now,
              }
            : trip,
        ),
      )
      push('¡Gracias por calificar el viaje!', 'success')
    },
    [flow.tripId, push],
  )

  const finishFlow = useCallback(() => setFlow(IDLE_FLOW), [])

  const resetDemo = useCallback(() => {
    const seeded = buildSeed()
    setTrips(seeded.trips)
    setDrivers(seeded.drivers)
    setIncidents(seeded.incidents)
    setFlow(IDLE_FLOW)
    clearFlow()
    // Las solicitudes del seed no deben aparecer como "nuevas" tras el reset.
    saveAdminSeenRequests(seeded.trips.map((trip) => trip.id))
    push('Datos del demo restablecidos correctamente.', 'success')
  }, [push])

  const setDriverAvailability = useCallback(
    (driverId: string, available: boolean) => {
      if (!available) {
        const hasActiveTrip = trips.some(
          (trip) => trip.driverId === driverId && trip.status === 'confirmado',
        )
        if (hasActiveTrip) {
          push(
            'No puedes marcar como no disponible a un conductor con un viaje activo.',
            'error',
          )
          return
        }
      }
      setDrivers((current) =>
        current.map((driver) =>
          driver.id === driverId ? { ...driver, available } : driver,
        ),
      )
      push(
        available
          ? 'Conductor marcado como disponible.'
          : 'Conductor marcado como no disponible.',
        'info',
      )
    },
    [push, trips],
  )

  const createIncident = useCallback(
    (input: { type: IncidentType; tripId: string | null; description: string }) => {
      const description = input.description.trim()
      if (!description) {
        push('Describe la incidencia antes de registrarla.', 'error')
        return null
      }
      const incident = buildIncident(incidents, input.type, input.tripId, description)
      setIncidents((current) => [incident, ...current])
      push(`Incidencia ${incident.code} registrada.`, 'success')
      return incident
    },
    [incidents, push],
  )

  const updateIncidentStatus = useCallback(
    (incidentId: string, status: IncidentStatus, resolution?: string) => {
      const now = new Date().toISOString()
      setIncidents((current) =>
        current.map((incident) =>
          incident.id === incidentId
            ? {
                ...incident,
                status,
                resolution:
                  status === 'resuelto'
                    ? resolution?.trim() ||
                      incident.resolution ||
                      'Resuelto desde el panel administrativo.'
                    : resolution?.trim() || incident.resolution,
                updatedAt: now,
              }
            : incident,
        ),
      )
      push('Estado de la incidencia actualizado.', 'success')
    },
    [push],
  )

  const cancelTripByAdmin = useCallback(
    (tripId: string, reason: string) => {
      const trip = trips.find((item) => item.id === tripId)
      if (!trip || trip.status === 'finalizado' || trip.status === 'cancelado') {
        push('Este viaje ya no se puede cancelar.', 'error')
        return
      }

      const now = new Date().toISOString()
      setTrips((current) =>
        current.map((item) =>
          item.id === tripId
            ? {
                ...item,
                status: 'cancelado',
                cancelReason: reason,
                cancelledAt: now,
                updatedAt: now,
              }
            : item,
        ),
      )
      if (trip.driverId) {
        setDrivers((current) =>
          current.map((driver) =>
            driver.id === trip.driverId ? { ...driver, available: true } : driver,
          ),
        )
      }

      const incident = buildIncident(
        incidents,
        'cancelacion',
        tripId,
        `Cancelación por el operador: ${reason}`,
      )
      setIncidents((current) => [incident, ...current])
      if (flow.tripId === tripId) setFlow(IDLE_FLOW)
      push('Viaje cancelado por el operador. Se registró una incidencia.', 'info')
    },
    [flow.tripId, incidents, push, trips],
  )

  const setReduceMotion = useCallback((value: boolean) => {
    setSettings({ reduceMotion: value })
  }, [])

  const setAutoAdvance = useCallback((value: boolean) => {
    setFlow((current) => {
      if (current.status !== 'confirmed') return { ...current, autoAdvance: value }
      const now = Date.now()

      if (!value) {
        // Pausa: guarda el instante exacto para congelar auto y barra.
        return {
          ...current,
          autoAdvance: false,
          stagePausedAt: new Date(now).toISOString(),
        }
      }

      // Reanuda desde el mismo avance, descontando el tiempo en pausa.
      return {
        ...current,
        autoAdvance: true,
        stageStartedAt: resumeStageStartedAt(
          current.stageStartedAt,
          current.stagePausedAt,
          now,
        ),
        stagePausedAt: undefined,
      }
    })
  }, [])

  const activeTrip = useMemo(
    () => trips.find((trip) => trip.id === flow.tripId) ?? null,
    [flow.tripId, trips],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      trips,
      drivers,
      incidents,
      flow,
      activeTrip,
      settings,
      publishRequest,
      cancelSearch,
      acceptOffer,
      rejectOffer,
      requestMoreOffers,
      updateFare,
      advanceStage,
      cancelTrip,
      rateTrip,
      finishFlow,
      resetDemo,
      setDriverAvailability,
      createIncident,
      updateIncidentStatus,
      cancelTripByAdmin,
      setReduceMotion,
      setAutoAdvance,
    }),
    [
      acceptOffer,
      activeTrip,
      advanceStage,
      cancelSearch,
      cancelTrip,
      cancelTripByAdmin,
      createIncident,
      drivers,
      finishFlow,
      flow,
      incidents,
      publishRequest,
      rateTrip,
      rejectOffer,
      requestMoreOffers,
      resetDemo,
      setAutoAdvance,
      setDriverAvailability,
      settings,
      setReduceMotion,
      trips,
      updateFare,
      updateIncidentStatus,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
