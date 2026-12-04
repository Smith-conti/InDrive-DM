import { describe, expect, it } from 'vitest'
import type { Driver, Trip } from '@/types'
import {
  computeMetrics,
  filterTrips,
  paymentDistribution,
  sortTripsNewestFirst,
  statusDistribution,
  tripsByDay,
} from '@/utils/trips'

const driver = (id: string, available: boolean): Driver => ({
  id,
  name: `Conductor ${id}`,
  vehicle: 'Toyota Yaris',
  plate: 'X1A-234',
  rating: 4.8,
  tripsCount: 10,
  available,
  avatarColor: '#202124',
  offerFactor: 1,
})

const trip = (partial: Partial<Trip> & Pick<Trip, 'id'>): Trip => ({
  code: `TRP-2026-${partial.id}`,
  passengerName: 'Pasajero demo',
  driverId: 'drv-1',
  driverName: 'Luis Quispe',
  originId: 'plaza-armas',
  originName: 'Plaza de Armas',
  destinationId: 'aeropuerto',
  destinationName: 'Aeropuerto Velasco Astete',
  distanceKm: 4,
  proposedFare: 1200,
  fare: 1250,
  paymentMethod: 'efectivo',
  status: 'finalizado',
  createdAt: '2026-05-10T15:00:00.000Z',
  updatedAt: '2026-05-10T15:00:00.000Z',
  ...partial,
})

const trips: Trip[] = [
  trip({ id: '1', status: 'finalizado', fare: 1250 }),
  trip({ id: '2', status: 'finalizado', fare: 800, paymentMethod: 'en_linea' }),
  trip({ id: '3', status: 'cancelado' }),
  trip({ id: '4', status: 'confirmado' }),
  trip({ id: '5', status: 'pendiente', driverId: null, driverName: null }),
]

describe('métricas administrativas', () => {
  it('cuenta viajes por estado e ingresos solo de finalizados', () => {
    const metrics = computeMetrics(trips, [driver('drv-1', true), driver('drv-2', false)])
    expect(metrics.total).toBe(5)
    expect(metrics.finalizados).toBe(2)
    expect(metrics.cancelados).toBe(1)
    expect(metrics.confirmados).toBe(1)
    expect(metrics.pendientes).toBe(1)
    expect(metrics.ingresos).toBe(2050)
    expect(metrics.conductoresDisponibles).toBe(1)
    expect(metrics.ticketPromedio).toBe(1025)
  })

  it('calcula la distribución por estado y pago', () => {
    const byStatus = statusDistribution(trips)
    expect(byStatus.find((item) => item.key === 'finalizado')?.value).toBe(2)
    expect(byStatus.find((item) => item.key === 'cancelado')?.value).toBe(1)

    const byPayment = paymentDistribution(trips)
    expect(byPayment.find((item) => item.key === 'efectivo')?.value).toBe(4)
    expect(byPayment.find((item) => item.key === 'en_linea')?.value).toBe(1)
  })

  it('agrupa viajes en los últimos siete días', () => {
    const now = new Date('2026-05-10T18:00:00.000Z')
    const buckets = tripsByDay(trips, 7, now)
    expect(buckets).toHaveLength(7)
    const total = buckets.reduce((sum, bucket) => sum + bucket.viajes, 0)
    expect(total).toBe(5)
  })
})

describe('filtros de viajes', () => {
  it('filtra por estado', () => {
    expect(filterTrips(trips, { query: '', status: 'finalizado', payment: 'todos' })).toHaveLength(2)
  })

  it('filtra por método de pago', () => {
    expect(filterTrips(trips, { query: '', status: 'todos', payment: 'en_linea' })).toHaveLength(1)
  })

  it('busca por código, pasajero, conductor o ruta sin distinguir mayúsculas', () => {
    expect(filterTrips(trips, { query: 'aeropuerto', status: 'todos', payment: 'todos' })).toHaveLength(5)
    expect(filterTrips(trips, { query: 'LUIS', status: 'todos', payment: 'todos' })).toHaveLength(4)
    expect(filterTrips(trips, { query: 'no-existe', status: 'todos', payment: 'todos' })).toHaveLength(0)
  })

  it('ordena los viajes más recientes primero', () => {
    const sorted = sortTripsNewestFirst([
      trip({ id: 'a', createdAt: '2026-05-10T10:00:00.000Z' }),
      trip({ id: 'b', createdAt: '2026-05-11T10:00:00.000Z' }),
    ])
    expect(sorted[0].id).toBe('b')
  })
})
