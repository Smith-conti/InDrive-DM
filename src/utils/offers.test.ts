import { describe, expect, it } from 'vitest'
import { DRIVERS_SEED } from '@/data/drivers'
import type { FlowRequest } from '@/types'
import { generateOffers } from '@/utils/offers'
import { suggestedFareCents } from '@/utils/fare'

const request: FlowRequest = {
  originId: 'plaza-armas',
  destinationId: 'aeropuerto',
  distanceKm: 4,
  proposedFare: suggestedFareCents(4),
  paymentMethod: 'efectivo',
}

describe('generación de ofertas simuladas', () => {
  it('genera como máximo la cantidad solicitada', () => {
    const offers = generateOffers({ request, drivers: DRIVERS_SEED, count: 3 })
    expect(offers.length).toBeLessThanOrEqual(3)
    expect(offers.length).toBeGreaterThan(0)
  })

  it('no ofrece conductores no disponibles', () => {
    const offers = generateOffers({ request, drivers: DRIVERS_SEED, count: 10 })
    const unavailableIds = DRIVERS_SEED.filter((driver) => !driver.available).map(
      (driver) => driver.id,
    )
    for (const offer of offers) {
      expect(unavailableIds).not.toContain(offer.driverId)
    }
  })

  it('respeta los conductores excluidos', () => {
    const first = generateOffers({ request, drivers: DRIVERS_SEED, count: 1 })[0]
    const second = generateOffers({
      request,
      drivers: DRIVERS_SEED,
      count: 1,
      excludeIds: [first.driverId],
    })
    expect(second[0]?.driverId).not.toBe(first.driverId)
  })

  it('aplica el factor de negociación al precio ofrecido', () => {
    const offers = generateOffers({ request, drivers: DRIVERS_SEED, count: 3 })
    for (const offer of offers) {
      const driver = DRIVERS_SEED.find((item) => item.id === offer.driverId)
      expect(driver).toBeDefined()
      if (!driver) continue
      const expected = Math.round((request.proposedFare * driver.offerFactor) / 10) * 10
      expect(offer.price).toBe(expected)
    }
  })

  it('reduce las respuestas cuando la tarifa es demasiado baja', () => {
    const lowRequest: FlowRequest = {
      ...request,
      proposedFare: Math.round(request.proposedFare * 0.35),
    }
    const normal = generateOffers({ request, drivers: DRIVERS_SEED, count: 10 })
    const low = generateOffers({ request: lowRequest, drivers: DRIVERS_SEED, count: 10 })
    expect(low.length).toBeLessThan(normal.length)
  })

  it('no devuelve ofertas si no hay conductores disponibles', () => {
    const busyDrivers = DRIVERS_SEED.map((driver) => ({ ...driver, available: false }))
    expect(generateOffers({ request, drivers: busyDrivers, count: 3 })).toEqual([])
  })
})
