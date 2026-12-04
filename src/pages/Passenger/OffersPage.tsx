import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  RefreshCw,
  SearchX,
  SlidersHorizontal,
  Users,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { OfferCard } from '@/components/passenger/OfferCard'
import { MapView } from '@/components/passenger/MapView'
import { RouteSummary } from '@/components/passenger/RouteSummary'
import { FareStepper } from '@/components/passenger/FareStepper'
import { CancelTripDialog } from '@/components/passenger/CancelTripDialog'
import { PaymentBadge } from '@/components/ui/StatusBadges'
import { formatPEN } from '@/utils/format'
import { clampFare, suggestedFareCents } from '@/utils/fare'

export function OffersPage() {
  const navigate = useNavigate()
  const {
    flow,
    activeTrip,
    acceptOffer,
    rejectOffer,
    requestMoreOffers,
    updateFare,
    cancelSearch,
  } = useApp()

  const [draftFare, setDraftFare] = useState(flow.request?.proposedFare ?? 0)
  const [cancelOpen, setCancelOpen] = useState(false)

  const requestedFare = flow.request?.proposedFare

  useEffect(() => {
    if (requestedFare) setDraftFare(requestedFare)
  }, [requestedFare])

  if (flow.status === 'searching') {
    return <Navigate to="/app/buscando" replace />
  }
  if (flow.status === 'confirmed' || flow.status === 'completed') {
    return <Navigate to="/app/viaje" replace />
  }
  if (flow.status !== 'offers' || !flow.request || !activeTrip) {
    return <Navigate to="/app" replace />
  }

  const request = flow.request
  const visibleOffers = flow.offers
    .slice(0, flow.revealed)
    .filter((offer) => offer.status === 'pending')
  const moreComing = flow.revealed < flow.offers.length
  const suggested = suggestedFareCents(request.distanceKm)
  const raiseFare = clampFare(Math.max(suggested, request.proposedFare + 100))

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Negociación de tarifa
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Ofertas de conductores
            </h1>
            <Badge tone="brand" icon={<Users aria-hidden="true" className="h-3.5 w-3.5" />}>
              {visibleOffers.length}{' '}
              {visibleOffers.length === 1 ? 'oferta visible' : 'ofertas visibles'}
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Revisa el precio, el vehículo y el tiempo de llegada. Puedes aceptar una oferta,
            rechazarla o ajustar tu tarifa para recibir nuevas propuestas.
          </p>
        </div>

        {visibleOffers.length > 0 && (
          <div className="space-y-3">
            {visibleOffers.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                proposedFare={request.proposedFare}
                onAccept={() => {
                  acceptOffer(offer.id)
                  navigate('/app/viaje')
                }}
                onReject={() => rejectOffer(offer.id)}
              />
            ))}
          </div>
        )}

        {visibleOffers.length === 0 && !moreComing && (
          <EmptyState
            icon={SearchX}
            title="Aún no hay ofertas con esta tarifa"
            description="Los conductores están evaluando tu solicitud. Sube un poco la tarifa o espera nuevas propuestas para continuar."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={() => updateFare(raiseFare)}>
                  Subir tarifa a {formatPEN(raiseFare)}
                </Button>
                <Button variant="outline" onClick={requestMoreOffers}>
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  Esperar nuevas ofertas
                </Button>
              </div>
            }
          />
        )}

        {moreComing && (
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-ink/20 bg-white p-4">
            <Spinner label="" />
            <div>
              <p className="text-sm font-semibold text-ink">Buscando más conductores…</p>
              <p className="text-xs text-muted">
                Las ofertas aparecen progresivamente. No cierres esta pantalla.
              </p>
            </div>
          </div>
        )}

        {visibleOffers.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            <Button variant="outline" onClick={requestMoreOffers}>
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Esperar nuevas ofertas
            </Button>
            <Button
              variant="outline"
              onClick={() => setCancelOpen(true)}
              className="border-danger/30 text-danger-strong hover:bg-danger/5"
            >
              <XCircle aria-hidden="true" className="h-4 w-4" />
              Cancelar solicitud
            </Button>
          </div>
        )}

        {visibleOffers.length === 0 && !moreComing && (
          <Button
            variant="outline"
            fullWidth
            onClick={() => setCancelOpen(true)}
            className="border-danger/30 text-danger-strong hover:bg-danger/5"
          >
            <XCircle aria-hidden="true" className="h-4 w-4" />
            Cancelar solicitud
          </Button>
        )}
      </div>

      <div className="space-y-4 lg:sticky lg:top-20">
        <MapView
          originId={activeTrip.originId}
          destinationId={activeTrip.destinationId}
          className="h-56 lg:h-64"
        />

        <Card>
          <CardHeader
            title="Ajusta tu tarifa"
            description="Al modificarla se generan nuevas propuestas."
          />
          <div className="space-y-3 px-4 py-4">
            <FareStepper
              id="offer-fare"
              value={draftFare}
              onChange={setDraftFare}
              compact
            />
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Sugerida: {formatPEN(suggested)}</span>
              <span>Tu tarifa actual: {formatPEN(request.proposedFare)}</span>
            </div>
            <Button fullWidth onClick={() => updateFare(draftFare)}>
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
              Actualizar tarifa
            </Button>
            <p className="text-xs text-muted">
              Si ofreces menos que la sugerencia, algunos conductores pueden no responder.
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader title="Tu solicitud" action={<PaymentBadge method={activeTrip.paymentMethod} />} />
          <div className="px-4 py-4">
            <RouteSummary
              originName={activeTrip.originName}
              destinationName={activeTrip.destinationName}
              distanceKm={activeTrip.distanceKm}
            />
            <div className="mt-3 flex items-center justify-between rounded-xl bg-surface2 px-3 py-2">
              <span className="text-sm text-muted">Tarifa propuesta</span>
              <strong className="text-lg text-ink">{formatPEN(request.proposedFare)}</strong>
            </div>
            <p className="mt-2 text-xs text-muted">Solicitud {activeTrip.code}</p>
          </div>
        </Card>
      </div>

      <CancelTripDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={(reason) => {
          setCancelOpen(false)
          cancelSearch(reason)
          navigate('/app')
        }}
        title="¿Cancelar la solicitud?"
        description="Perderás las ofertas recibidas. La solicitud quedará registrada como cancelada en el historial."
        confirmLabel="Sí, cancelar solicitud"
      />
    </div>
  )
}
