import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BellRing } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useToast } from '@/context/ToastContext'
import {
  loadAdminSeenRequests,
  saveAdminSeenRequests,
} from '@/services/storage'
import { formatPEN } from '@/utils/format'
import { cn } from '@/utils/cn'
import { diffNewTrips, isActionableRequest } from '@/utils/notifications'
import { TRIP_STATUS_LABELS } from '@/types'

/**
 * Aviso operativo de solicitudes recibidas desde el módulo del pasajero.
 *
 * - Muestra un banner en todas las páginas del panel administrativo.
 * - Detecta las solicitudes nuevas comparándolas con las que ya existían al
 *   abrir la app, incluso si llegan desde otra pestaña mediante el evento
 *   `storage` que ya sincroniza `AppContext`.
 * - Emite una notificación emergente al operador cuando llega una solicitud.
 */
export function AdminRequestAlerts() {
  const { trips } = useApp()
  const { push } = useToast()
  const [newRequestIds, setNewRequestIds] = useState<string[]>([])

  const pending = useMemo(
    () => trips.filter((trip) => trip.status === 'pendiente'),
    [trips],
  )

  const newRequests = useMemo(
    () =>
      trips.filter(
        (trip) => newRequestIds.includes(trip.id) && isActionableRequest(trip),
      ),
    [newRequestIds, trips],
  )

  useEffect(() => {
    const tripIds = trips.map((trip) => trip.id)
    const seen = loadAdminSeenRequests()

    // Primera ejecución sin referencia previa: lo que ya existe no es nuevo.
    if (seen === null) {
      saveAdminSeenRequests(tripIds)
      return
    }

    const added = diffNewTrips(trips, seen)
    saveAdminSeenRequests(tripIds)

    if (added.length === 0) return

    setNewRequestIds((current) => [
      ...new Set([...current, ...added.map((trip) => trip.id)]),
    ])

    const newest = added[added.length - 1]
    if (added.length === 1) {
      push(
        `Nueva solicitud: ${newest.originName} → ${newest.destinationName} · ${formatPEN(newest.fare)}`,
        'info',
      )
    } else {
      push(`Llegaron ${added.length} nuevas solicitudes de viaje.`, 'info')
    }
  }, [push, trips])

  if (pending.length === 0 && newRequests.length === 0) return null

  const hasNew = newRequests.length > 0
  const newest = newRequests[newRequests.length - 1]
  const isConfirmed = newest?.status === 'confirmado'

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'mb-4 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3',
        hasNew ? 'border-info/25 bg-info-bg' : 'border-ink/10 bg-white',
      )}
    >
      <span
        className={cn(
          'grid h-9 w-9 shrink-0 place-items-center rounded-lg',
          hasNew ? 'bg-white text-info' : 'bg-surface2 text-ink',
        )}
      >
        <BellRing aria-hidden="true" className="h-4 w-4" />
      </span>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'text-sm font-semibold',
            hasNew ? 'text-info' : 'text-ink',
          )}
        >
          {hasNew
            ? newRequests.length === 1
              ? 'Nueva solicitud de viaje'
              : `${newRequests.length} nuevas solicitudes de viaje`
            : pending.length === 1
              ? '1 solicitud pendiente'
              : `${pending.length} solicitudes pendientes`}
        </p>
        <p className="mt-0.5 text-xs leading-snug text-muted">
          {hasNew && newest
            ? `${newest.originName} → ${newest.destinationName} · ${formatPEN(newest.fare)} · ${
                isConfirmed
                  ? `${TRIP_STATUS_LABELS[newest.status]} con ${newest.driverName ?? 'conductor'}`
                  : 'sin conductor asignado'
              }.`
            : 'Sin conductor asignado. Revísalas para gestionarlas desde el panel.'}
        </p>
      </div>

      <Link
        to={hasNew && isConfirmed ? '/admin/viajes' : '/admin/viajes?estado=pendiente'}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-ink/15 bg-white px-4 text-sm font-semibold text-ink hover:bg-surface2"
      >
        Revisar solicitudes
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
  )
}
