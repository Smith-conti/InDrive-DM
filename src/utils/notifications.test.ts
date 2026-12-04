import { describe, expect, it } from 'vitest'
import type { Trip } from '@/types'
import { diffNewTrips, isActionableRequest } from '@/utils/notifications'

const trip = (partial: Partial<Trip> & Pick<Trip, 'id'>): Trip => ({
  code: `TRP-2026-${partial.id}`,
  passengerName: 'Pasajero demo',
  driverId: null,
  driverName: null,
  originId: 'plaza-armas',
  originName: 'Plaza de Armas',
  destinationId: 'qorikancha',
  destinationName: 'Qorikancha',
  distanceKm: 2,
  proposedFare: 500,
  fare: 500,
  paymentMethod: 'efectivo',
  status: 'pendiente',
  createdAt: '2026-05-10T15:00:00.000Z',
  updatedAt: '2026-05-10T15:00:00.000Z',
  ...partial,
})

describe('alertas de solicitudes del panel administrativo', () => {
  it('no marca solicitudes nuevas cuando no hay referencia previa', () => {
    expect(diffNewTrips([trip({ id: '1' })], null)).toEqual([])
  })

  it('detecta solo los viajes que no estaban vistos', () => {
    const trips = [trip({ id: '1' }), trip({ id: '2' }), trip({ id: '3' })]
    const added = diffNewTrips(trips, ['1', '3'])
    expect(added.map((item) => item.id)).toEqual(['2'])
  })

  it('no reporta nada cuando todos los viajes ya estaban vistos', () => {
    const trips = [trip({ id: '1' }), trip({ id: '2' })]
    expect(diffNewTrips(trips, ['1', '2'])).toEqual([])
  })

  it('considera accionables las solicitudes pendientes y confirmadas', () => {
    expect(isActionableRequest(trip({ id: '1', status: 'pendiente' }))).toBe(true)
    expect(isActionableRequest(trip({ id: '2', status: 'confirmado' }))).toBe(true)
    expect(isActionableRequest(trip({ id: '3', status: 'finalizado' }))).toBe(false)
    expect(isActionableRequest(trip({ id: '4', status: 'cancelado' }))).toBe(false)
  })
})
