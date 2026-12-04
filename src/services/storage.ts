import type { AppData, FlowState, Settings } from '@/types'

const NAMESPACE = 'indrive-dm'
const VERSION = 1

export const STORAGE_KEYS = {
  trips: `${NAMESPACE}:v${VERSION}:trips`,
  drivers: `${NAMESPACE}:v${VERSION}:drivers`,
  incidents: `${NAMESPACE}:v${VERSION}:incidents`,
  flow: `${NAMESPACE}:v${VERSION}:flow`,
  settings: `${NAMESPACE}:v${VERSION}:settings`,
  adminSeenRequests: `${NAMESPACE}:v${VERSION}:admin-seen-requests`,
} as const

export const STORAGE_VERSION = VERSION

function readJSON<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeJSON(storage: Storage, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`No se pudo guardar "${key}" en el almacenamiento local.`, error)
  }
}

export function loadTrips(): AppData['trips'] | null {
  if (typeof window === 'undefined') return null
  const trips = readJSON<AppData['trips']>(window.localStorage, STORAGE_KEYS.trips)
  return Array.isArray(trips) ? trips : null
}

export function loadDrivers(): AppData['drivers'] | null {
  if (typeof window === 'undefined') return null
  const drivers = readJSON<AppData['drivers']>(window.localStorage, STORAGE_KEYS.drivers)
  return Array.isArray(drivers) ? drivers : null
}

export function loadIncidents(): AppData['incidents'] | null {
  if (typeof window === 'undefined') return null
  const incidents = readJSON<AppData['incidents']>(
    window.localStorage,
    STORAGE_KEYS.incidents,
  )
  return Array.isArray(incidents) ? incidents : null
}

export function saveTrips(trips: AppData['trips']): void {
  writeJSON(window.localStorage, STORAGE_KEYS.trips, trips)
}

export function saveDrivers(drivers: AppData['drivers']): void {
  writeJSON(window.localStorage, STORAGE_KEYS.drivers, drivers)
}

export function saveIncidents(incidents: AppData['incidents']): void {
  writeJSON(window.localStorage, STORAGE_KEYS.incidents, incidents)
}

export function saveAppData(data: AppData): void {
  saveTrips(data.trips)
  saveDrivers(data.drivers)
  saveIncidents(data.incidents)
}

const VALID_FLOW_STATUSES = new Set(['idle', 'searching', 'offers', 'confirmed', 'completed'])

export function loadFlow(): FlowState | null {
  if (typeof window === 'undefined') return null
  const flow = readJSON<FlowState>(window.sessionStorage, STORAGE_KEYS.flow)
  if (!flow || !VALID_FLOW_STATUSES.has(flow.status)) return null
  if (!Array.isArray(flow.offers)) return null
  if (flow.status !== 'idle' && !flow.tripId) return null
  return flow
}

export function saveFlow(flow: FlowState): void {
  writeJSON(window.sessionStorage, STORAGE_KEYS.flow, flow)
}

export function clearFlow(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEYS.flow)
  } catch {
    // El almacenamiento puede estar deshabilitado; no es un error fatal.
  }
}

export function loadSettings(): Settings {
  if (typeof window === 'undefined') return { reduceMotion: false }
  return (
    readJSON<Settings>(window.localStorage, STORAGE_KEYS.settings) ?? {
      reduceMotion: false,
    }
  )
}

export function saveSettings(settings: Settings): void {
  writeJSON(window.localStorage, STORAGE_KEYS.settings, settings)
}

/**
 * IDs de viajes que el operador ya vio. Permite distinguir una solicitud nueva
 * de las que ya existían al abrir el panel.
 */
export function loadAdminSeenRequests(): string[] | null {
  if (typeof window === 'undefined') return null
  const ids = readJSON<unknown>(window.localStorage, STORAGE_KEYS.adminSeenRequests)
  if (!Array.isArray(ids)) return null
  return ids.filter((id): id is string => typeof id === 'string')
}

export function saveAdminSeenRequests(ids: string[]): void {
  writeJSON(window.localStorage, STORAGE_KEYS.adminSeenRequests, ids)
}

/** Borra todas las claves del demo en LocalStorage y SessionStorage. */
export function clearDemoStorage(): void {
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      window.localStorage.removeItem(key)
      window.sessionStorage.removeItem(key)
    } catch {
      // Ignorar entornos sin almacenamiento disponible.
    }
  }
}
