import type {
  Driver,
  Incident,
  PaymentMethod,
  Trip,
  TripStatus,
} from '@/types'
import { limaDayKey } from '@/utils/format'

export interface TripFilters {
  query: string
  status: TripStatus | 'todos'
  payment: PaymentMethod | 'todos'
}

export interface Metrics {
  total: number
  pendientes: number
  confirmados: number
  finalizados: number
  cancelados: number
  conductoresDisponibles: number
  ingresos: number
  ticketPromedio: number
}

export function sortTripsNewestFirst(trips: Trip[]): Trip[] {
  return [...trips].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export function filterTrips(trips: Trip[], filters: TripFilters): Trip[] {
  const query = filters.query.trim().toLowerCase()

  return trips.filter((trip) => {
    if (filters.status !== 'todos' && trip.status !== filters.status) return false
    if (filters.payment !== 'todos' && trip.paymentMethod !== filters.payment) return false
    if (!query) return true

    const haystack = [
      trip.code,
      trip.passengerName,
      trip.driverName ?? '',
      trip.originName,
      trip.destinationName,
    ]
      .join(' ')
      .toLowerCase()

    return haystack.includes(query)
  })
}

export function computeMetrics(trips: Trip[], drivers: Driver[]): Metrics {
  const finalizados = trips.filter((trip) => trip.status === 'finalizado')
  const ingresos = finalizados.reduce((sum, trip) => sum + trip.fare, 0)

  return {
    total: trips.length,
    pendientes: trips.filter((trip) => trip.status === 'pendiente').length,
    confirmados: trips.filter((trip) => trip.status === 'confirmado').length,
    finalizados: finalizados.length,
    cancelados: trips.filter((trip) => trip.status === 'cancelado').length,
    conductoresDisponibles: drivers.filter((driver) => driver.available).length,
    ingresos,
    ticketPromedio: finalizados.length > 0 ? Math.round(ingresos / finalizados.length) : 0,
  }
}

export function statusDistribution(trips: Trip[]): Array<{
  key: TripStatus
  label: string
  value: number
  color: string
}> {
  const items: Array<{ key: TripStatus; label: string; color: string }> = [
    { key: 'pendiente', label: 'Pendiente', color: '#B45309' },
    { key: 'confirmado', label: 'Confirmado', color: '#1D4ED8' },
    { key: 'finalizado', label: 'Finalizado', color: '#4D7C0F' },
    { key: 'cancelado', label: 'Cancelado', color: '#DC2626' },
  ]

  return items.map((item) => ({
    ...item,
    value: trips.filter((trip) => trip.status === item.key).length,
  }))
}

export function paymentDistribution(trips: Trip[]): Array<{
  key: PaymentMethod
  label: string
  value: number
  color: string
}> {
  return [
    {
      key: 'efectivo',
      label: 'Efectivo',
      color: '#4D7C0F',
      value: trips.filter((trip) => trip.paymentMethod === 'efectivo').length,
    },
    {
      key: 'en_linea',
      label: 'Pago en línea',
      color: '#1D4ED8',
      value: trips.filter((trip) => trip.paymentMethod === 'en_linea').length,
    },
  ]
}

export function tripsByDay(
  trips: Trip[],
  days = 7,
  now = new Date(),
): Array<{ key: string; label: string; viajes: number }> {
  const formatter = new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'America/Lima',
  })

  const buckets: Array<{ key: string; label: string; viajes: number }> = []

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000)
    buckets.push({
      key: limaDayKey(date),
      label: formatter.format(date),
      viajes: 0,
    })
  }

  const index = new Map(buckets.map((bucket) => [bucket.key, bucket]))
  for (const trip of trips) {
    const key = limaDayKey(new Date(trip.createdAt))
    const bucket = index.get(key)
    if (bucket) bucket.viajes += 1
  }

  return buckets
}

export function driverTrips(trips: Trip[], driverId: string): Trip[] {
  return trips.filter((trip) => trip.driverId === driverId)
}

export function driverHasActiveTrip(trips: Trip[], driverId: string): boolean {
  return trips.some(
    (trip) =>
      trip.driverId === driverId &&
      (trip.status === 'confirmado' || trip.status === 'pendiente'),
  )
}

export function incidentsByStatus(incidents: Incident[]): Record<string, number> {
  return incidents.reduce<Record<string, number>>((acc, incident) => {
    acc[incident.status] = (acc[incident.status] ?? 0) + 1
    return acc
  }, {})
}
