export const BASE_FARE_CENTS = 300
export const PER_KM_CENTS = 220
export const MIN_FARE_CENTS = 500
export const MAX_FARE_CENTS = 20000
export const FARE_STEP_CENTS = 50

export function clampFare(cents: number): number {
  if (!Number.isFinite(cents)) return MIN_FARE_CENTS
  return Math.min(MAX_FARE_CENTS, Math.max(MIN_FARE_CENTS, Math.round(cents)))
}

/** Tarifa sugerida: S/ 3.00 de base + S/ 2.20 por km, redondeada a S/ 0.10. */
export function suggestedFareCents(distanceKm: number): number {
  const raw = BASE_FARE_CENTS + Math.max(0, distanceKm) * PER_KM_CENTS
  return Math.max(MIN_FARE_CENTS, Math.round(raw / 10) * 10)
}

export function adjustFare(cents: number, steps: number): number {
  return clampFare(cents + steps * FARE_STEP_CENTS)
}

export function fareDelta(cents: number, reference: number): number {
  return cents - reference
}
