import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarClock, Filter, Search, SearchX, XCircle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { ADMIN_CANCEL_REASONS } from '@/data/reasons'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Field, SelectField, inputClass } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { PaymentBadge, TripStatusBadge } from '@/components/ui/StatusBadges'
import { RouteSummary } from '@/components/passenger/RouteSummary'
import { Stars } from '@/components/ui/Stars'
import {
  PAYMENT_LABELS,
  TRIP_STATUS_LABELS,
  type PaymentMethod,
  type Trip,
  type TripStatus,
} from '@/types'
import { formatDateTime, formatDistance, formatPEN } from '@/utils/format'
import { filterTrips, sortTripsNewestFirst } from '@/utils/trips'
import { cn } from '@/utils/cn'

const PAGE_SIZE = 8
const STATUS_VALUES: Array<TripStatus | 'todos'> = [
  'todos',
  'pendiente',
  'confirmado',
  'finalizado',
  'cancelado',
]
const PAYMENT_VALUES: Array<PaymentMethod | 'todos'> = [
  'todos',
  'efectivo',
  'en_linea',
]

export function TripsPage() {
  const { trips, cancelTripByAdmin } = useApp()
  const [params, setParams] = useSearchParams()
  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Trip | null>(null)
  const [cancelReason, setCancelReason] = useState(ADMIN_CANCEL_REASONS[0])

  const rawStatus = params.get('estado') ?? 'todos'
  const status: TripStatus | 'todos' = STATUS_VALUES.includes(rawStatus as TripStatus)
    ? (rawStatus as TripStatus)
    : 'todos'
  const rawPayment = params.get('pago') ?? 'todos'
  const payment: PaymentMethod | 'todos' = PAYMENT_VALUES.includes(
    rawPayment as PaymentMethod,
  )
    ? (rawPayment as PaymentMethod)
    : 'todos'
  const query = params.get('q') ?? ''

  const rawPage = Number.parseInt(params.get('pagina') ?? '1', 10)
  const requestedPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1

  const filtered = useMemo(
    () => sortTripsNewestFirst(filterTrips(trips, { query, status, payment })),
    [payment, query, status, trips],
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  const start = (page - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  const selectedTrip = detailsId
    ? trips.find((trip) => trip.id === detailsId) ?? null
    : null

  useEffect(() => {
    if (cancelTarget) setCancelReason(ADMIN_CANCEL_REASONS[0])
  }, [cancelTarget])

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'todos') next.delete(key)
    else next.set(key, value)
    if (key !== 'pagina') next.delete('pagina')
    setParams(next, { replace: true })
  }

  const clearFilters = () => setParams(new URLSearchParams(), { replace: true })

  const canCancel = (trip: Trip) =>
    trip.status === 'pendiente' || trip.status === 'confirmado'

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Gestión de viajes"
        title="Viajes del sistema"
        description="Los viajes creados desde el módulo del pasajero aparecen aquí automáticamente. Busca, filtra, revisa el detalle o cancela una solicitud activa."
        actions={
          <Badge tone="brand" icon={<Filter aria-hidden="true" className="h-3.5 w-3.5" />}>
            {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
          </Badge>
        }
      />

      <Card>
        <div className="grid gap-3 px-4 py-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_180px_auto] xl:items-end">
          <div>
            <label htmlFor="trip-search" className="mb-1.5 block text-xs font-semibold text-muted">
              Buscar
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              />
              <input
                id="trip-search"
                type="search"
                value={query}
                placeholder="Código, pasajero, conductor o ruta"
                onChange={(event) => updateParam('q', event.target.value)}
                className={cn(inputClass, 'pl-9')}
              />
            </div>
          </div>

          <div>
            <label htmlFor="trip-status" className="mb-1.5 block text-xs font-semibold text-muted">
              Estado
            </label>
            <SelectField
              id="trip-status"
              value={status}
              onChange={(event) => updateParam('estado', event.target.value)}
            >
              {STATUS_VALUES.map((value) => (
                <option key={value} value={value}>
                  {value === 'todos' ? 'Todos los estados' : TRIP_STATUS_LABELS[value]}
                </option>
              ))}
            </SelectField>
          </div>

          <div>
            <label htmlFor="trip-payment" className="mb-1.5 block text-xs font-semibold text-muted">
              Método de pago
            </label>
            <SelectField
              id="trip-payment"
              value={payment}
              onChange={(event) => updateParam('pago', event.target.value)}
            >
              {PAYMENT_VALUES.map((value) => (
                <option key={value} value={value}>
                  {value === 'todos' ? 'Todos los pagos' : PAYMENT_LABELS[value]}
                </option>
              ))}
            </SelectField>
          </div>

          <Button variant="outline" onClick={clearFilters} className="xl:mb-0">
            <XCircle aria-hidden="true" className="h-4 w-4" />
            Limpiar filtros
          </Button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No encontramos viajes"
          description="Prueba con otro término de búsqueda o cambia los filtros de estado y método de pago."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-muted">
                    <th className="px-4 py-3 font-semibold">Código</th>
                    <th className="px-4 py-3 font-semibold">Pasajero</th>
                    <th className="px-4 py-3 font-semibold">Conductor</th>
                    <th className="px-4 py-3 font-semibold">Ruta</th>
                    <th className="px-4 py-3 font-semibold">Tarifa</th>
                    <th className="px-4 py-3 font-semibold">Pago</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                    <th className="px-4 py-3 font-semibold">Fecha</th>
                    <th className="px-4 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((trip) => (
                    <tr key={trip.id} className="border-b border-ink/5 last:border-0">
                      <td className="px-4 py-3 font-semibold text-ink">{trip.code}</td>
                      <td className="px-4 py-3 text-muted">{trip.passengerName}</td>
                      <td className="px-4 py-3 text-muted">{trip.driverName ?? '—'}</td>
                      <td className="max-w-[220px] px-4 py-3 text-muted">
                        <span className="block truncate">
                          {trip.originName} → {trip.destinationName}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-ink">{formatPEN(trip.fare)}</td>
                      <td className="px-4 py-3">
                        <PaymentBadge method={trip.paymentMethod} />
                      </td>
                      <td className="px-4 py-3">
                        <TripStatusBadge status={trip.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {formatDateTime(trip.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => setDetailsId(trip.id)}>
                          Detalle
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-3 md:hidden">
            {pageItems.map((trip) => (
              <Card key={trip.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-muted">{trip.code}</p>
                    <p className="mt-0.5 font-semibold text-ink">{trip.passengerName}</p>
                    <p className="text-xs text-muted">
                      {trip.originName} → {trip.destinationName}
                    </p>
                  </div>
                  <TripStatusBadge status={trip.status} />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <strong className="text-ink">{formatPEN(trip.fare)}</strong>
                  <PaymentBadge method={trip.paymentMethod} />
                  <span className="text-xs text-muted">{formatDateTime(trip.createdAt)}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  fullWidth
                  className="mt-3"
                  onClick={() => setDetailsId(trip.id)}
                >
                  Ver detalle
                </Button>
              </Card>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3">
            <p className="text-xs text-muted">
              Mostrando {start + 1}–{Math.min(start + PAGE_SIZE, filtered.length)} de{' '}
              {filtered.length} viajes
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => updateParam('pagina', String(page - 1))}
              >
                Anterior
              </Button>
              <span className="text-sm text-muted">
                Página {page} de {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => updateParam('pagina', String(page + 1))}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </>
      )}

      <Modal
        open={Boolean(selectedTrip)}
        onClose={() => setDetailsId(null)}
        title={selectedTrip ? `Viaje ${selectedTrip.code}` : 'Detalle del viaje'}
        description={selectedTrip ? formatDateTime(selectedTrip.createdAt) : undefined}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setDetailsId(null)}>
              Cerrar
            </Button>
            {selectedTrip && canCancel(selectedTrip) && (
              <Button
                variant="danger"
                onClick={() => {
                  setCancelTarget(selectedTrip)
                  setDetailsId(null)
                }}
              >
                <XCircle aria-hidden="true" className="h-4 w-4" />
                Cancelar viaje
              </Button>
            )}
          </>
        }
      >
        {selectedTrip && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <TripStatusBadge status={selectedTrip.status} />
              <PaymentBadge method={selectedTrip.paymentMethod} />
              <Badge tone="neutral" icon={<CalendarClock aria-hidden="true" className="h-3.5 w-3.5" />}>
                {formatDateTime(selectedTrip.createdAt)}
              </Badge>
            </div>

            <div className="rounded-xl border border-ink/10 bg-surface2 p-3">
              <RouteSummary
                originName={selectedTrip.originName}
                destinationName={selectedTrip.destinationName}
                distanceKm={selectedTrip.distanceKm}
              />
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Pasajero</dt>
                <dd className="text-sm text-ink">{selectedTrip.passengerName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Conductor</dt>
                <dd className="text-sm text-ink">{selectedTrip.driverName ?? 'Sin asignar'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Tarifa propuesta
                </dt>
                <dd className="text-sm text-ink">{formatPEN(selectedTrip.proposedFare)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Tarifa acordada
                </dt>
                <dd className="text-sm font-semibold text-ink">{formatPEN(selectedTrip.fare)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Distancia
                </dt>
                <dd className="text-sm text-ink">{formatDistance(selectedTrip.distanceKm)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Calificación
                </dt>
                <dd className="text-sm text-ink">
                  {selectedTrip.rating ? (
                    <Stars rating={selectedTrip.rating} />
                  ) : (
                    'Sin calificación'
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Inicio</dt>
                <dd className="text-sm text-ink">
                  {selectedTrip.startedAt ? formatDateTime(selectedTrip.startedAt) : 'No registrado'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Finalización
                </dt>
                <dd className="text-sm text-ink">
                  {selectedTrip.completedAt
                    ? formatDateTime(selectedTrip.completedAt)
                    : 'No registrada'}
                </dd>
              </div>
            </dl>

            {selectedTrip.status === 'cancelado' && (
              <div className="rounded-xl border border-danger/20 bg-danger/5 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-danger-strong">
                  Motivo de cancelación
                </p>
                <p className="mt-1 text-sm text-ink">
                  {selectedTrip.cancelReason ?? 'No especificado'}
                </p>
              </div>
            )}

            {selectedTrip.ratingComment && (
              <div className="rounded-xl bg-surface2 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Comentario del pasajero
                </p>
                <p className="mt-1 text-sm text-ink">{selectedTrip.ratingComment}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (!cancelTarget) return
          cancelTripByAdmin(cancelTarget.id, cancelReason)
          setCancelTarget(null)
        }}
        title="¿Cancelar este viaje?"
        description="El viaje se marcará como cancelado y se creará una incidencia de seguimiento."
        confirmLabel="Cancelar viaje"
      >
        <Field id="admin-cancel-reason" label="Motivo de cancelación" required>
          <SelectField
            id="admin-cancel-reason"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
          >
            {ADMIN_CANCEL_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </SelectField>
        </Field>
      </ConfirmDialog>
    </div>
  )
}
