import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Clock3, MapPin, Radar, ShieldCheck, XCircle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { MapView } from '@/components/passenger/MapView'
import { RouteSummary } from '@/components/passenger/RouteSummary'
import { CancelTripDialog } from '@/components/passenger/CancelTripDialog'
import { PaymentBadge } from '@/components/ui/StatusBadges'
import { formatPEN } from '@/utils/format'

function formatElapsed(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export function SearchingPage() {
  const navigate = useNavigate()
  const { flow, activeTrip, cancelSearch } = useApp()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (flow.status === 'offers') {
    return <Navigate to="/app/ofertas" replace />
  }
  if (flow.status === 'confirmed' || flow.status === 'completed') {
    return <Navigate to="/app/viaje" replace />
  }
  if (flow.status !== 'searching' || !flow.request || !activeTrip) {
    return <Navigate to="/app" replace />
  }

  const elapsed = Math.max(
    0,
    Math.floor((now - new Date(activeTrip.createdAt).getTime()) / 1000),
  )

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-4">
        <Card className="overflow-hidden">
          <div className="bg-ink px-5 py-6 text-white">
            <div className="flex items-center gap-3">
              <span className="relative grid h-12 w-12 place-items-center rounded-full bg-brand text-ink">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-brand animate-pulse-soft"
                />
                <Radar aria-hidden="true" className="relative h-6 w-6" />
              </span>
              <div>
                <h1 className="text-lg font-semibold">Buscando conductores cercanos</h1>
                <p className="text-sm text-white/70" role="status">
                  Enviamos tu solicitud a conductores disponibles en Cusco.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[11px] uppercase tracking-wide text-white/60">Tiempo</p>
                <p className="text-lg font-bold tabular-nums">{formatElapsed(elapsed)}</p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[11px] uppercase tracking-wide text-white/60">Tarifa</p>
                <p className="text-lg font-bold">{formatPEN(flow.request.proposedFare)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 px-4 py-4 sm:px-5">
            <RouteSummary
              originName={activeTrip.originName}
              destinationName={activeTrip.destinationName}
              distanceKm={activeTrip.distanceKm}
            />
            <div className="flex flex-wrap items-center gap-2">
              <PaymentBadge method={activeTrip.paymentMethod} />
              <Badge tone="neutral" icon={<Clock3 aria-hidden="true" className="h-3.5 w-3.5" />}>
                Solicitud {activeTrip.code}
              </Badge>
            </div>
          </div>
        </Card>

        <div className="space-y-2" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3"
            >
              <span className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-surface2" />
              <div className="flex-1 space-y-2">
                <span className="block h-3 w-1/2 animate-pulse rounded bg-surface2" />
                <span className="block h-2.5 w-2/3 animate-pulse rounded bg-surface2" />
              </div>
              <span className="h-6 w-14 animate-pulse rounded-full bg-surface2" />
            </div>
          ))}
          <p className="pt-1 text-center text-xs text-muted">
            Las ofertas aparecerán progresivamente. Puedes cancelar en cualquier momento.
          </p>
        </div>

        <Button
          variant="outline"
          fullWidth
          onClick={() => setCancelOpen(true)}
          className="border-danger/30 text-danger-strong hover:bg-danger/5"
        >
          <XCircle aria-hidden="true" className="h-4 w-4" />
          Cancelar solicitud
        </Button>
      </div>

      <div className="space-y-4">
        <MapView
          originId={activeTrip.originId}
          destinationId={activeTrip.destinationId}
          className="h-64 lg:h-[460px]"
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-ink/10 bg-white p-3 text-sm text-muted">
          <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" />
          <p>
            <strong className="text-ink">Negociación simulada:</strong> cada conductor evalúa tu
            tarifa y responde con un precio. No se comparte información real ni se realizan pagos.
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-ink/10 bg-white p-3 text-sm text-muted">
          <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" />
          <p>
            Origen: <strong className="text-ink">{activeTrip.originName}</strong>. Destino:{' '}
            <strong className="text-ink">{activeTrip.destinationName}</strong>.
          </p>
        </div>
      </div>

      <CancelTripDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={(reason) => {
          setCancelOpen(false)
          cancelSearch(reason)
          navigate('/app')
        }}
        title="¿Cancelar la búsqueda?"
        description="Aún no has confirmado un conductor. La solicitud se guardará como cancelada en el historial."
        confirmLabel="Sí, cancelar búsqueda"
      />
    </div>
  )
}
