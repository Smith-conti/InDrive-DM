import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { IncidentStatusBadge } from '@/components/ui/StatusBadges'
import {
  Field,
  SelectField,
  TextAreaField,
  inputClass,
} from '@/components/ui/Field'
import {
  INCIDENT_STATUS_LABELS,
  INCIDENT_TYPE_LABELS,
  type Incident,
  type IncidentStatus,
  type IncidentType,
} from '@/types'
import { formatDateTime } from '@/utils/format'
import { sortTripsNewestFirst } from '@/utils/trips'
import { cn } from '@/utils/cn'

const INCIDENT_TYPES: IncidentType[] = ['cancelacion', 'pago', 'tarifa', 'atencion']
const INCIDENT_STATUSES: IncidentStatus[] = ['pendiente', 'en_revision', 'resuelto']

export function IncidentsPage() {
  const { incidents, trips, createIncident, updateIncidentStatus } = useApp()

  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'todos'>('todos')
  const [typeFilter, setTypeFilter] = useState<IncidentType | 'todos'>('todos')
  const [query, setQuery] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [newType, setNewType] = useState<IncidentType>('cancelacion')
  const [newTripId, setNewTripId] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [descriptionError, setDescriptionError] = useState('')

  const [manageId, setManageId] = useState<string | null>(null)
  const [draftStatus, setDraftStatus] = useState<IncidentStatus>('pendiente')
  const [resolution, setResolution] = useState('')

  const selected = manageId
    ? incidents.find((incident) => incident.id === manageId) ?? null
    : null

  useEffect(() => {
    if (createOpen) {
      setNewType('cancelacion')
      setNewTripId('')
      setNewDescription('')
      setDescriptionError('')
    }
  }, [createOpen])

  useEffect(() => {
    if (selected) {
      setDraftStatus(selected.status)
      setResolution(selected.resolution ?? '')
    }
  }, [selected])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return [...incidents]
      .filter((incident) => {
        if (statusFilter !== 'todos' && incident.status !== statusFilter) return false
        if (typeFilter !== 'todos' && incident.type !== typeFilter) return false
        if (!normalized) return true
        const trip = trips.find((item) => item.id === incident.tripId)
        return [
          incident.code,
          incident.description,
          INCIDENT_TYPE_LABELS[incident.type],
          trip?.code ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(normalized)
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
  }, [incidents, query, statusFilter, trips, typeFilter])

  const pending = incidents.filter((incident) => incident.status === 'pendiente').length
  const inReview = incidents.filter((incident) => incident.status === 'en_revision').length
  const resolved = incidents.filter((incident) => incident.status === 'resuelto').length

  const recentTrips = sortTripsNewestFirst(trips).slice(0, 15)

  const tripCode = (incident: Incident) =>
    trips.find((trip) => trip.id === incident.tripId)?.code ?? 'Sin viaje'

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Gestión de incidencias"
        title="Incidencias y seguimiento"
        description="Registra y actualiza incidencias simuladas de cancelaciones, pagos, tarifas y atención. Las cancelaciones del pasajero generan una incidencia automáticamente."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Nueva incidencia
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Pendientes" value={String(pending)} icon={Clock3} tone="warning" />
        <StatCard label="En revisión" value={String(inReview)} icon={AlertTriangle} tone="info" />
        <StatCard label="Resueltas" value={String(resolved)} icon={CheckCircle2} tone="success" />
      </div>

      <Card>
        <div className="grid gap-3 px-4 py-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_180px]">
          <div>
            <label
              htmlFor="incident-search"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Buscar
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              />
              <input
                id="incident-search"
                type="search"
                value={query}
                placeholder="Código, descripción o viaje"
                onChange={(event) => setQuery(event.target.value)}
                className={cn(inputClass, 'pl-9')}
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="incident-status"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Estado
            </label>
            <SelectField
              id="incident-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as IncidentStatus | 'todos')
              }
            >
              <option value="todos">Todos</option>
              {INCIDENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {INCIDENT_STATUS_LABELS[status]}
                </option>
              ))}
            </SelectField>
          </div>
          <div>
            <label
              htmlFor="incident-type"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Tipo
            </label>
            <SelectField
              id="incident-type"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as IncidentType | 'todos')
              }
            >
              <option value="todos">Todos</option>
              {INCIDENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {INCIDENT_TYPE_LABELS[type]}
                </option>
              ))}
            </SelectField>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No hay incidencias que coincidan"
          description="Ajusta la búsqueda o los filtros, o registra una nueva incidencia para la simulación."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('')
                  setStatusFilter('todos')
                  setTypeFilter('todos')
                }}
              >
                Limpiar filtros
              </Button>
              <Button onClick={() => setCreateOpen(true)}>
                <Plus aria-hidden="true" className="h-4 w-4" />
                Nueva incidencia
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-muted">
                    <th className="px-4 py-3 font-semibold">Código</th>
                    <th className="px-4 py-3 font-semibold">Tipo</th>
                    <th className="px-4 py-3 font-semibold">Viaje</th>
                    <th className="px-4 py-3 font-semibold">Descripción</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                    <th className="px-4 py-3 font-semibold">Fecha</th>
                    <th className="px-4 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((incident) => (
                    <tr key={incident.id} className="border-b border-ink/5 last:border-0">
                      <td className="px-4 py-3 font-semibold text-ink">{incident.code}</td>
                      <td className="px-4 py-3 text-muted">
                        {INCIDENT_TYPE_LABELS[incident.type]}
                      </td>
                      <td className="px-4 py-3 text-muted">{tripCode(incident)}</td>
                      <td className="max-w-[280px] px-4 py-3 text-muted">
                        <span className="block truncate">{incident.description}</span>
                      </td>
                      <td className="px-4 py-3">
                        <IncidentStatusBadge status={incident.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {formatDateTime(incident.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setManageId(incident.id)}
                        >
                          Gestionar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-3 lg:hidden">
            {filtered.map((incident) => (
              <Card key={incident.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-muted">{incident.code}</p>
                    <p className="mt-0.5 font-semibold text-ink">
                      {INCIDENT_TYPE_LABELS[incident.type]}
                    </p>
                    <p className="text-xs text-muted">{tripCode(incident)}</p>
                  </div>
                  <IncidentStatusBadge status={incident.status} />
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{incident.description}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-xs text-muted">{formatDateTime(incident.createdAt)}</span>
                  <Button size="sm" variant="outline" onClick={() => setManageId(incident.id)}>
                    Gestionar
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar incidencia"
        description="La incidencia se guarda en el navegador y aparece en el seguimiento administrativo."
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                if (!newDescription.trim()) {
                  setDescriptionError('Describe la incidencia antes de registrarla.')
                  document.getElementById('incident-description')?.focus()
                  return
                }
                const incident = createIncident({
                  type: newType,
                  tripId: newTripId || null,
                  description: newDescription,
                })
                if (incident) setCreateOpen(false)
              }}
            >
              Registrar incidencia
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field id="incident-type-new" label="Tipo de incidencia" required>
            <SelectField
              id="incident-type-new"
              value={newType}
              onChange={(event) => setNewType(event.target.value as IncidentType)}
            >
              {INCIDENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {INCIDENT_TYPE_LABELS[type]}
                </option>
              ))}
            </SelectField>
          </Field>

          <Field
            id="incident-trip"
            label="Viaje asociado (opcional)"
            hint="Puedes vincular la incidencia a uno de los últimos viajes."
          >
            <SelectField
              id="incident-trip"
              value={newTripId}
              onChange={(event) => setNewTripId(event.target.value)}
            >
              <option value="">Sin viaje asociado</option>
              {recentTrips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.code} · {trip.passengerName}
                </option>
              ))}
            </SelectField>
          </Field>

          <Field
            id="incident-description"
            label="Descripción"
            required
            error={descriptionError}
            hint="Máximo 300 caracteres."
          >
            <TextAreaField
              id="incident-description"
              value={newDescription}
              maxLength={300}
              placeholder="Describe el problema o la solicitud del usuario…"
              invalid={Boolean(descriptionError)}
              aria-describedby={
                descriptionError ? 'incident-description-error' : 'incident-description-hint'
              }
              onChange={(event) => {
                setNewDescription(event.target.value)
                if (descriptionError) setDescriptionError('')
              }}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(selected)}
        onClose={() => setManageId(null)}
        title={selected ? `Incidencia ${selected.code}` : 'Gestionar incidencia'}
        description={selected ? formatDateTime(selected.createdAt) : undefined}
        footer={
          <>
            <Button variant="outline" onClick={() => setManageId(null)}>
              Cerrar
            </Button>
            <Button
              onClick={() => {
                if (!selected) return
                updateIncidentStatus(selected.id, draftStatus, resolution)
                setManageId(null)
              }}
            >
              Guardar cambios
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <IncidentStatusBadge status={selected.status} />
              <Badge tone="neutral">{INCIDENT_TYPE_LABELS[selected.type]}</Badge>
              <Badge tone="neutral">{tripCode(selected)}</Badge>
            </div>

            <div className="rounded-xl bg-surface2 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Descripción
              </p>
              <p className="mt-1 text-sm text-ink">{selected.description}</p>
            </div>

            <Field id="incident-status-manage" label="Estado" required>
              <SelectField
                id="incident-status-manage"
                value={draftStatus}
                onChange={(event) => setDraftStatus(event.target.value as IncidentStatus)}
              >
                {INCIDENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {INCIDENT_STATUS_LABELS[status]}
                  </option>
                ))}
              </SelectField>
            </Field>

            {draftStatus === 'resuelto' && (
              <Field
                id="incident-resolution"
                label="Resolución"
                hint="Se guarda como sustento de la atención simulada."
              >
                <TextAreaField
                  id="incident-resolution"
                  value={resolution}
                  maxLength={300}
                  placeholder="Describe cómo se resolvió la incidencia…"
                  aria-describedby="incident-resolution-hint"
                  onChange={(event) => setResolution(event.target.value)}
                />
              </Field>
            )}

            <p className="text-xs text-muted">
              Los cambios se reflejan de inmediato en los indicadores del panel administrativo.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
