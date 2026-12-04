export type PaymentMethod = 'efectivo' | 'en_linea'

export type TripStatus = 'pendiente' | 'confirmado' | 'finalizado' | 'cancelado'

export type TripStage = 'arriving' | 'arrived' | 'in_trip'

export type FlowStatus = 'idle' | 'searching' | 'offers' | 'confirmed' | 'completed'

export type IncidentType = 'cancelacion' | 'pago' | 'tarifa' | 'atencion'

export type IncidentStatus = 'pendiente' | 'en_revision' | 'resuelto'

export interface LocationPoint {
  id: string
  name: string
  address: string
  lat: number
  lng: number
}

export interface Driver {
  id: string
  name: string
  vehicle: string
  plate: string
  rating: number
  tripsCount: number
  available: boolean
  avatarColor: string
  /** Multiplicador usado para simular la contraoferta del conductor. */
  offerFactor: number
}

export interface Trip {
  id: string
  code: string
  passengerName: string
  driverId: string | null
  driverName: string | null
  originId: string
  originName: string
  destinationId: string
  destinationName: string
  distanceKm: number
  proposedFare: number
  fare: number
  paymentMethod: PaymentMethod
  status: TripStatus
  createdAt: string
  updatedAt: string
  startedAt?: string
  completedAt?: string
  cancelledAt?: string
  cancelReason?: string
  rating?: number
  ratingComment?: string
}

export interface Offer {
  id: string
  driverId: string
  driverName: string
  vehicle: string
  plate: string
  rating: number
  avatarColor: string
  etaMin: number
  price: number
  createdAt: string
  status: 'pending' | 'accepted' | 'rejected'
}

export interface Incident {
  id: string
  code: string
  tripId: string | null
  type: IncidentType
  description: string
  status: IncidentStatus
  createdAt: string
  updatedAt: string
  resolution?: string
}

export interface FlowRequest {
  originId: string
  destinationId: string
  distanceKm: number
  proposedFare: number
  paymentMethod: PaymentMethod
}

export interface FlowState {
  status: FlowStatus
  tripId?: string
  request?: FlowRequest
  offers: Offer[]
  revealed: number
  agreedFare?: number
  stage?: TripStage
  /** Momento en que comenzó la etapa actual; alimenta la animación automática. */
  stageStartedAt?: string
  /** Instante en que se pausó la etapa; congela el auto y la barra de avance. */
  stagePausedAt?: string
  /** Si es `false`, la simulación espera al botón manual. Por defecto avanza sola. */
  autoAdvance?: boolean
}

export interface AppData {
  trips: Trip[]
  drivers: Driver[]
  incidents: Incident[]
}

export interface Settings {
  reduceMotion: boolean
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  efectivo: 'Efectivo',
  en_linea: 'Pago en línea (simulado)',
}

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  finalizado: 'Finalizado',
  cancelado: 'Cancelado',
}

export const STAGE_LABELS: Record<TripStage, string> = {
  arriving: 'Conductor en camino',
  arrived: 'Conductor en el punto de recogida',
  in_trip: 'Viaje en curso',
}

export const INCIDENT_TYPE_LABELS: Record<IncidentType, string> = {
  cancelacion: 'Cancelación de viaje',
  pago: 'Problema de pago',
  tarifa: 'Tarifa',
  atencion: 'Atención al usuario',
}

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  resuelto: 'Resuelto',
}
