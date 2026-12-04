export function uid(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${random}`
}

export function nextTripCode(trips: Array<{ code: string }>, date = new Date()): string {
  const year = date.getFullYear()
  const sequence = trips.length + 1
  return `TRP-${year}-${String(sequence).padStart(4, '0')}`
}

export function nextIncidentCode(incidents: Array<{ code: string }>, date = new Date()): string {
  const year = date.getFullYear()
  const sequence = incidents.length + 1
  return `INC-${year}-${String(sequence).padStart(3, '0')}`
}
