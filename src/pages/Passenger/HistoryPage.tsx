import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CarFront, CircleDollarSign, History, ReceiptText } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Stars } from '@/components/ui/Stars'
import { PaymentBadge, TripStatusBadge } from '@/components/ui/StatusBadges'
import { RouteSummary } from '@/components/passenger/RouteSummary'
import type { Trip } from '@/types'
import { formatDateTime, formatDistance, formatPEN, pluralize } from '@/utils/format'
import { sortTripsNewestFirst } from '@/utils/trips'
import { cn } from '@/utils/cn'

type HistoryFilter = 'todos' | 'finalizado' | 'cancelado'

const TABS: Array<{ value: HistoryFilter; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'finalizado', label: 'Finalizados' },
  { value: 'cancelado', label: 'Cancelados' },
]

export function HistoryPage() {
  const { trips } = useApp()
  const [filter, setFilter] = useState<HistoryFilter>('todos')
  const [selected, setSelected] = useState<Trip | null>(null)

  const myTrips = useMemo(
    () =>
      sortTripsNewestFirst(
        trips.filter((trip) => trip.passengerName === 'Pasajero demo'),
      ),
    [trips],
  )

  const finalizados = myTrips.filter((trip) => trip.status === 'finalizado')
  const cancelados = myTrips.filter((trip) => trip.status === 'cancelado')
  const totalSpent = finalizados.reduce((sum, trip) => sum + trip.fare, 0)

  const filtered = myTrips.filter((trip) => {
    if (filter === 'todos') return true
    return trip.status === filter
  })

  const countFor = (value: HistoryFilter) =>
    value === 'todos'
      ? myTrips.length
      : value === 'finalizado'
        ? finalizados.length
        : cancelados.length

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Historial de viajes"
        title="Tus viajes en este navegador"
        description="Los registros se guardan en LocalStorage. Puedes consultar viajes finalizados y cancelados, incluso después de recargar la página."
        actions={
          <Link
            to="/app"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-ink hover:bg-brand-strong"
          >
            <CarFront aria-hidden="true" className="h-4 w-4" />
            Solicitar viaje
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Viajes totales</p>
          <p className="mt-1 text-2xl font-bold text-ink">{myTrips.length}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Finalizados</p>
          <p className="mt-1 text-2xl font-bold text-ink">{finalizados.length}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Gasto simulado
          </p>
          <p className="mt-1 text-2xl font-bold text-ink">{formatPEN(totalSpent)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar historial">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={filter === tab.value}
            onClick={() => setFilter(tab.value)}
            className={cn(
              'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors',
              filter === tab.value
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-white text-ink hover:bg-surface2',
            )}
          >
            {tab.label}
            <span
              className={cn(
                'rounded-full px-1.5 text-xs',
                filter === tab.value ? 'bg-white/20' : 'bg-surface2',
              )}
            >
              {countFor(tab.value)}
            </span>
          </button>
        ))}
      </div>

      {myTrips.length === 0 ? (
        <EmptyState
          icon={History}
          title="Aún no tienes viajes registrados"
          description="Cuando solicites un viaje, aparecerá aquí con su estado, tarifa y calificación. Los datos se conservan al recargar."
          action={
            <Link
              to="/app"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-ink hover:bg-brand-strong"
            >
              <CarFront aria-hidden="true" className="h-4 w-4" />
              Crear mi primer viaje
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No hay viajes con este filtro"
          description={`Tienes ${pluralize(myTrips.length, 'viaje registrado', 'viajes registrados')}, pero ninguno coincide con el estado seleccionado.`}
          action={
            <Button variant="outline" onClick={() => setFilter('todos')}>
              Ver todos los viajes
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((trip) => (
            <article
              key={trip.id}
              className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {trip.code}
                    </p>
                    <TripStatusBadge status={trip.status} />
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-ink">
                    {trip.originName} → {trip.destinationName}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">{formatDateTime(trip.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-ink">{formatPEN(trip.fare)}</p>
                  <p className="text-xs text-muted">{formatDistance(trip.distanceKm)}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="text-muted">
                  Conductor: <strong className="text-ink">{trip.driverName ?? 'Sin asignar'}</strong>
                </span>
                <PaymentBadge method={trip.paymentMethod} />
                {trip.rating ? (
                  <Stars rating={trip.rating} />
                ) : (
                  <span className="text-xs text-muted">Sin calificación</span>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-auto"
                  onClick={() => setSelected(trip)}
                >
                  Ver detalle
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Viaje ${selected.code}` : 'Detalle del viaje'}
        description={selected ? formatDateTime(selected.createdAt) : undefined}
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setSelected(null)}>
            Cerrar
          </Button>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <TripStatusBadge status={selected.status} />
              <PaymentBadge method={selected.paymentMethod} />
              <Badge tone="neutral" icon={<CircleDollarSign aria-hidden="true" className="h-3.5 w-3.5" />}>
                {formatPEN(selected.fare)}
              </Badge>
            </div>

            <div className="rounded-xl border border-ink/10 bg-surface2 p-3">
              <RouteSummary
                originName={selected.originName}
                destinationName={selected.destinationName}
                distanceKm={selected.distanceKm}
              />
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Conductor</dt>
                <dd className="text-sm text-ink">{selected.driverName ?? 'Sin asignar'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Tarifa propuesta
                </dt>
                <dd className="text-sm text-ink">{formatPEN(selected.proposedFare)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Inicio</dt>
                <dd className="text-sm text-ink">
                  {selected.startedAt ? formatDateTime(selected.startedAt) : 'No registrado'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Finalización
                </dt>
                <dd className="text-sm text-ink">
                  {selected.completedAt ? formatDateTime(selected.completedAt) : 'No registrada'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Calificación
                </dt>
                <dd className="text-sm text-ink">
                  {selected.rating ? <Stars rating={selected.rating} /> : 'Sin calificación'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Método de pago
                </dt>
                <dd className="text-sm text-ink">
                  {selected.paymentMethod === 'efectivo' ? 'Efectivo' : 'Pago en línea (simulado)'}
                </dd>
              </div>
            </dl>

            {selected.ratingComment && (
              <div className="rounded-xl bg-surface2 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Comentario del pasajero
                </p>
                <p className="mt-1 text-sm text-ink">{selected.ratingComment}</p>
              </div>
            )}

            {selected.status === 'cancelado' && (
              <div className="rounded-xl border border-danger/20 bg-danger/5 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-danger-strong">
                  Motivo de cancelación
                </p>
                <p className="mt-1 text-sm text-ink">
                  {selected.cancelReason ?? 'No especificado'}
                </p>
                {selected.cancelledAt && (
                  <p className="mt-1 text-xs text-muted">
                    Registrada el {formatDateTime(selected.cancelledAt)}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
