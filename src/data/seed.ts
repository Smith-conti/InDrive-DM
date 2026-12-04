import { DRIVERS_SEED } from '@/data/drivers'
import { LOCATIONS } from '@/data/locations'
import type {
  AppData,
  Incident,
  IncidentStatus,
  IncidentType,
  PaymentMethod,
  Trip,
  TripStatus,
} from '@/types'
import { suggestedFareCents } from '@/utils/fare'
import { routeDistanceKm } from '@/utils/geo'

const PASSENGERS = [
  'Lucía Quispe',
  'Carlos Mamani',
  'Ana Huamán',
  'Diego Ccori',
  'Valeria Núñez',
  'José Condori',
  'María Ttito',
  'Andrés Salas',
  'Fiorella Rojas',
  'Renzo Aparicio',
  'Katherine Loayza',
  'Bruno Farfán',
]

const CANCEL_REASONS = [
  'El pasajero ya no necesitaba el viaje',
  'Demora mayor a la esperada',
  'Cambio de destino',
  'El conductor no llegó al punto de recojo',
  'Solicitud duplicada',
]

const INCIDENT_DESCRIPTIONS: Record<IncidentType, string[]> = {
  cancelacion: [
    'El pasajero canceló el viaje después de confirmar al conductor.',
    'El conductor canceló la asignación por problemas mecánicos.',
  ],
  pago: [
    'El pago en línea simulado no se reflejó en el resumen del viaje.',
    'El pasajero reporta un cobro duplicado en efectivo.',
  ],
  tarifa: [
    'Discrepancia entre la tarifa acordada y el monto mostrado.',
    'El pasajero solicita revisar el ajuste de tarifa aplicado.',
  ],
  atencion: [
    'Comentario sobre el trato del conductor durante el viaje.',
    'Solicitud de información sobre el procedimiento de reclamos.',
  ],
}

const INCIDENT_TYPES: IncidentType[] = [
  'cancelacion',
  'pago',
  'tarifa',
  'atencion',
  'cancelacion',
  'atencion',
]

const INCIDENT_STATUSES: IncidentStatus[] = [
  'pendiente',
  'en_revision',
  'resuelto',
  'pendiente',
  'en_revision',
  'resuelto',
]

function mulberry32(seed: number): () => number {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function roundTo(cents: number, step: number): number {
  return Math.round(cents / step) * step
}

function limaDateAt(now: Date, dayOffset: number, hour: number, minute: number): Date {
  const base = new Date(now.getTime() - dayOffset * 24 * 60 * 60 * 1000)
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(base)
    .split('-')
    .map(Number)

  // Lima es UTC-5 durante todo el año (sin horario de verano).
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], hour + 5, minute))
}

/**
 * Datos iniciales deterministas. Se generan una sola vez y se persisten en
 * LocalStorage, de modo que las métricas del panel administrativo son estables.
 */
export function buildSeed(now = new Date()): AppData {
  const random = mulberry32(20260513)
  const year = now.getFullYear()
  const drivers = DRIVERS_SEED.map((driver) => ({ ...driver }))

  const statuses: TripStatus[] = shuffle(
    [
      ...Array<TripStatus>(26).fill('finalizado'),
      ...Array<TripStatus>(7).fill('cancelado'),
      ...Array<TripStatus>(5).fill('confirmado'),
      ...Array<TripStatus>(4).fill('pendiente'),
    ],
    random,
  )

  const drafts: Array<Omit<Trip, 'id' | 'code'>> = []

  for (let index = 0; index < statuses.length; index += 1) {
    const status = statuses[index]
    const dayOffset =
      status === 'pendiente'
        ? 0
        : status === 'confirmado'
          ? random() < 0.6
            ? 0
            : 1
          : Math.floor(random() * 14)

    const createdAt =
      status === 'pendiente'
        ? new Date(now.getTime() - Math.floor(random() * 5 * 60) * 60 * 1000)
        : limaDateAt(now, dayOffset, 6 + Math.floor(random() * 15), Math.floor(random() * 60))

    const origin = LOCATIONS[Math.floor(random() * LOCATIONS.length)]
    let destination = LOCATIONS[Math.floor(random() * LOCATIONS.length)]
    while (destination.id === origin.id) {
      destination = LOCATIONS[Math.floor(random() * LOCATIONS.length)]
    }

    const distanceKm = routeDistanceKm(origin, destination)
    const suggested = suggestedFareCents(distanceKm)
    const proposedFare = roundTo(suggested * (0.9 + random() * 0.2), 50)
    const agreedFare = roundTo(proposedFare * (0.95 + random() * 0.2), 10)
    const driver = status === 'pendiente' ? null : drivers[Math.floor(random() * drivers.length)]
    const paymentMethod: PaymentMethod = random() < 0.62 ? 'efectivo' : 'en_linea'
    const createdAtIso = createdAt.toISOString()

    let updatedAt = createdAtIso
    let startedAt: string | undefined
    let completedAt: string | undefined
    let cancelledAt: string | undefined
    let cancelReason: string | undefined
    let rating: number | undefined
    let ratingComment: string | undefined

    if (status === 'finalizado') {
      startedAt = new Date(createdAt.getTime() + 6 * 60 * 1000).toISOString()
      const durationMin = 15 + Math.floor(random() * 22)
      completedAt = new Date(
        createdAt.getTime() + (6 + durationMin) * 60 * 1000,
      ).toISOString()
      updatedAt = completedAt
      if (random() < 0.68) {
        rating = 3 + Math.floor(random() * 3)
        if (random() < 0.35) {
          ratingComment =
            rating === 5
              ? 'Conductor puntual y amable.'
              : rating === 4
                ? 'Buen viaje, llegó rápido.'
                : 'El viaje cumplió, aunque hubo demora.'
        }
      }
    }

    if (status === 'cancelado') {
      cancelledAt = new Date(
        createdAt.getTime() + (2 + Math.floor(random() * 9)) * 60 * 1000,
      ).toISOString()
      updatedAt = cancelledAt
      cancelReason = CANCEL_REASONS[Math.floor(random() * CANCEL_REASONS.length)]
    }

    drafts.push({
      passengerName: PASSENGERS[Math.floor(random() * PASSENGERS.length)],
      driverId: driver?.id ?? null,
      driverName: driver?.name ?? null,
      originId: origin.id,
      originName: origin.name,
      destinationId: destination.id,
      destinationName: destination.name,
      distanceKm,
      proposedFare,
      fare: status === 'finalizado' || status === 'confirmado' ? agreedFare : proposedFare,
      paymentMethod,
      status,
      createdAt: createdAtIso,
      updatedAt,
      startedAt,
      completedAt,
      cancelledAt,
      cancelReason,
      rating,
      ratingComment,
    })
  }

  const chronological = [...drafts].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )

  const trips: Trip[] = chronological.map((draft, index) => ({
    ...draft,
    id: `seed-trip-${index + 1}`,
    code: `TRP-${year}-${String(index + 1).padStart(4, '0')}`,
  }))

  // Algunos viajes iniciales pertenecen al pasajero del demo para que el
  // historial no aparezca vacío en la primera visita.
  const demoFinalized = trips.filter((trip) => trip.status === 'finalizado').slice(-2)
  demoFinalized.forEach((trip, index) => {
    trip.passengerName = 'Pasajero demo'
    trip.rating = index === 0 ? 5 : 4
    trip.ratingComment =
      index === 0 ? 'Conductor puntual y amable.' : 'Buen viaje, llegó rápido.'
  })
  const demoCancelled = trips.find((trip) => trip.status === 'cancelado')
  if (demoCancelled) demoCancelled.passengerName = 'Pasajero demo'

  const activeDriverIds = new Set(
    trips
      .filter((trip) => trip.status === 'confirmado')
      .map((trip) => trip.driverId)
      .filter((id): id is string => Boolean(id)),
  )
  for (const driver of drivers) {
    if (activeDriverIds.has(driver.id)) driver.available = false
  }

  const cancelledTrips = trips.filter((trip) => trip.status === 'cancelado')
  const incidents: Incident[] = INCIDENT_TYPES.map((type, index) => {
    const status = INCIDENT_STATUSES[index]
    const trip = cancelledTrips[index % Math.max(1, cancelledTrips.length)]
    const createdAt = trip?.cancelledAt ?? now.toISOString()

    return {
      id: `seed-incident-${index + 1}`,
      code: `INC-${year}-${String(index + 1).padStart(3, '0')}`,
      tripId: trip?.id ?? null,
      type,
      description:
        INCIDENT_DESCRIPTIONS[type][index % INCIDENT_DESCRIPTIONS[type].length],
      status,
      createdAt,
      updatedAt: createdAt,
      resolution:
        status === 'resuelto'
          ? 'Se contactó al usuario y se registró la solución en el sistema simulado.'
          : undefined,
    }
  })

  return {
    trips: trips.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
    drivers,
    incidents,
  }
}
