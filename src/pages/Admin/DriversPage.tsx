import { useMemo, useState } from 'react'
import {
  CarFront,
  CheckCircle2,
  Search,
  Star,
  Users,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Stars } from '@/components/ui/Stars'
import { TripStatusBadge } from '@/components/ui/StatusBadges'
import { inputClass } from '@/components/ui/Field'
import { formatDateTime, formatPEN } from '@/utils/format'
import { driverHasActiveTrip, driverTrips, sortTripsNewestFirst } from '@/utils/trips'
import { cn } from '@/utils/cn'

type AvailabilityFilter = 'todos' | 'disponibles' | 'no_disponibles'

export function DriversPage() {
  const { drivers, trips, setDriverAvailability } = useApp()
  const [query, setQuery] = useState('')
  const [availability, setAvailability] = useState<AvailabilityFilter>('todos')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return drivers.filter((driver) => {
      if (availability === 'disponibles' && !driver.available) return false
      if (availability === 'no_disponibles' && driver.available) return false
      if (!normalized) return true
      return [driver.name, driver.vehicle, driver.plate]
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    })
  }, [availability, drivers, query])

  const selected = selectedId
    ? drivers.find((driver) => driver.id === selectedId) ?? null
    : null
  const selectedTrips = selected
    ? sortTripsNewestFirst(driverTrips(trips, selected.id))
    : []

  const availableCount = drivers.filter((driver) => driver.available).length
  const activeCount = drivers.filter((driver) => driverHasActiveTrip(trips, driver.id)).length
  const averageRating =
    drivers.length > 0
      ? drivers.reduce((sum, driver) => sum + driver.rating, 0) / drivers.length
      : 0

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Gestión de conductores"
        title="Conductores del demo"
        description="Conductores ficticios con disponibilidad, calificación y viajes simulados. Puedes cambiar su disponibilidad para afectar las ofertas del pasajero."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Conductores" value={String(drivers.length)} icon={Users} tone="brand" />
        <StatCard
          label="Disponibles"
          value={String(availableCount)}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Con viaje activo"
          value={String(activeCount)}
          icon={CarFront}
          tone="info"
        />
        <StatCard
          label="Calificación promedio"
          value={averageRating.toFixed(1)}
          icon={Star}
          tone="warning"
        />
      </div>

      <Card>
        <div className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_200px]">
          <div>
            <label htmlFor="driver-search" className="mb-1.5 block text-xs font-semibold text-muted">
              Buscar conductor
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              />
              <input
                id="driver-search"
                type="search"
                value={query}
                placeholder="Nombre, vehículo o placa"
                onChange={(event) => setQuery(event.target.value)}
                className={cn(inputClass, 'pl-9')}
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="driver-availability"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Disponibilidad
            </label>
            <select
              id="driver-availability"
              value={availability}
              onChange={(event) => setAvailability(event.target.value as AvailabilityFilter)}
              className={inputClass}
            >
              <option value="todos">Todos</option>
              <option value="disponibles">Disponibles</option>
              <option value="no_disponibles">No disponibles</option>
            </select>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No hay conductores que coincidan"
          description="Cambia el término de búsqueda o el filtro de disponibilidad."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('')
                setAvailability('todos')
              }}
            >
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((driver) => {
            const hasActive = driverHasActiveTrip(trips, driver.id)
            const demoCount = driverTrips(trips, driver.id).length

            return (
              <Card key={driver.id} className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar name={driver.name} color={driver.avatarColor} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="truncate text-base font-semibold text-ink">{driver.name}</h2>
                      <Badge tone={driver.available ? 'success' : 'neutral'}>
                        {driver.available ? 'Disponible' : 'No disponible'}
                      </Badge>
                    </div>
                    <p className="truncate text-sm text-muted">
                      {driver.vehicle} · {driver.plate}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Stars rating={driver.rating} />
                      <span className="text-xs text-muted">{driver.tripsCount} viajes históricos</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-surface2 px-3 py-2">
                  <div>
                    <p className="text-xs text-muted">Viajes en el demo</p>
                    <p className="text-sm font-semibold text-ink">{demoCount}</p>
                  </div>
                  <div className="text-right">
                    <p className="mb-1 text-xs text-muted">Disponibilidad</p>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={driver.available}
                      aria-label={`Disponibilidad de ${driver.name}`}
                      disabled={hasActive}
                      onClick={() => setDriverAvailability(driver.id, !driver.available)}
                      className={cn(
                        'relative inline-flex h-7 w-12 items-center rounded-full transition-colors',
                        driver.available ? 'bg-brand-strong' : 'bg-ink/20',
                        hasActive && 'cursor-not-allowed opacity-50',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
                          driver.available ? 'translate-x-6' : 'translate-x-1',
                        )}
                      />
                    </button>
                  </div>
                </div>

                {hasActive && (
                  <p className="mt-1.5 text-xs text-warning">
                    Tiene un viaje activo: no se puede desactivar.
                  </p>
                )}

                <Button
                  size="sm"
                  variant="outline"
                  fullWidth
                  className="mt-3"
                  onClick={() => setSelectedId(driver.id)}
                >
                  Ver detalle
                </Button>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.name ?? 'Detalle del conductor'}
        description={selected ? `${selected.vehicle} · ${selected.plate}` : undefined}
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setSelectedId(null)}>
            Cerrar
          </Button>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={selected.available ? 'success' : 'neutral'}>
                {selected.available ? 'Disponible' : 'No disponible'}
              </Badge>
              <Badge tone="warning" icon={<Star aria-hidden="true" className="h-3.5 w-3.5" />}>
                {selected.rating.toFixed(1)} de 5
              </Badge>
              <Badge tone="neutral">{selected.tripsCount} viajes históricos</Badge>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Vehículo
                </dt>
                <dd className="text-sm text-ink">{selected.vehicle}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Placa</dt>
                <dd className="text-sm text-ink">{selected.plate}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Viajes registrados en el demo
                </dt>
                <dd className="text-sm text-ink">{selectedTrips.length}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Viajes finalizados en el demo
                </dt>
                <dd className="text-sm text-ink">
                  {selectedTrips.filter((trip) => trip.status === 'finalizado').length}
                </dd>
              </div>
            </dl>

            <div>
              <p className="mb-2 text-sm font-semibold text-ink">Viajes recientes</p>
              {selectedTrips.length === 0 ? (
                <p className="rounded-xl bg-surface2 px-3 py-2 text-sm text-muted">
                  Este conductor aún no tiene viajes registrados en el demo.
                </p>
              ) : (
                <ul className="divide-y divide-ink/5 rounded-xl border border-ink/10">
                  {selectedTrips.slice(0, 5).map((trip) => (
                    <li key={trip.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-muted">{trip.code}</p>
                        <p className="truncate text-sm text-ink">
                          {trip.originName} → {trip.destinationName}
                        </p>
                        <p className="text-xs text-muted">{formatDateTime(trip.createdAt)}</p>
                      </div>
                      <span className="text-sm font-semibold text-ink">{formatPEN(trip.fare)}</span>
                      <TripStatusBadge status={trip.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {!selected.available && driverHasActiveTrip(trips, selected.id) && (
              <p className="flex items-center gap-2 rounded-xl bg-warning-bg px-3 py-2 text-xs font-medium text-warning">
                <XCircle aria-hidden="true" className="h-4 w-4" />
                No disponible porque tiene un viaje activo en la simulación.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
