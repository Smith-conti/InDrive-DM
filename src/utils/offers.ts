import type { Driver, Offer } from '@/types'
import type { FlowRequest } from '@/types'
import { MIN_FARE_CENTS, suggestedFareCents } from '@/utils/fare'
import { uid } from '@/utils/id'

interface GenerateOffersInput {
  request: FlowRequest
  drivers: Driver[]
  count: number
  offset?: number
  excludeIds?: string[]
}

/**
 * Genera ofertas simuladas en función de la tarifa propuesta.
 *
 * Regla de negociación: cada conductor tiene un umbral relativo a la tarifa
 * sugerida. Si el pasajero ofrece muy poco, los conductores con expectativas
 * altas no responden. El precio ofrecido aplica el factor del conductor.
 */
export function generateOffers({
  request,
  drivers,
  count,
  offset = 0,
  excludeIds = [],
}: GenerateOffersInput): Offer[] {
  const suggested = suggestedFareCents(request.distanceKm)
  const proposed = request.proposedFare

  const available = drivers.filter(
    (driver) => driver.available && !excludeIds.includes(driver.id),
  )
  if (available.length === 0) return []

  const start = available.length > 0 ? offset % available.length : 0
  const rotated = [...available.slice(start), ...available.slice(0, start)]

  const offers: Offer[] = []
  for (const driver of rotated) {
    if (offers.length >= count) break

    const threshold = suggested * (0.6 + (driver.offerFactor - 0.95))
    if (proposed < threshold) continue

    const price = Math.max(
      MIN_FARE_CENTS,
      Math.round((proposed * driver.offerFactor) / 10) * 10,
    )

    offers.push({
      id: uid('offer'),
      driverId: driver.id,
      driverName: driver.name,
      vehicle: driver.vehicle,
      plate: driver.plate,
      rating: driver.rating,
      avatarColor: driver.avatarColor,
      etaMin: 3 + ((offset + offers.length) % 6),
      price,
      createdAt: new Date().toISOString(),
      status: 'pending',
    })
  }

  return offers
}
