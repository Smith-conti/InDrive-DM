import type { Trip } from '@/types'

/**
 * Devuelve los viajes que no estaban en la lista de IDs ya vistos por el
 * operador. Si no hay referencia previa (`null`), no se considera ninguno como
 * nuevo para evitar falsos avisos en la primera apertura.
 */
export function diffNewTrips(trips: Trip[], seenIds: string[] | null): Trip[] {
  if (seenIds === null) return []
  const known = new Set(seenIds)
  return trips.filter((trip) => !known.has(trip.id))
}

/** Solicitudes que aún requieren atención del operador. */
export function isActionableRequest(trip: Trip): boolean {
  return trip.status === 'pendiente' || trip.status === 'confirmado'
}
