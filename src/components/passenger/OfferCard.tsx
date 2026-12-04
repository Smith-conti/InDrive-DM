import { Check, Clock3 } from 'lucide-react'
import type { Offer } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Stars } from '@/components/ui/Stars'
import { formatPEN } from '@/utils/format'

interface OfferCardProps {
  offer: Offer
  proposedFare: number
  onAccept: () => void
  onReject: () => void
}

export function OfferCard({ offer, proposedFare, onAccept, onReject }: OfferCardProps) {
  const delta = offer.price - proposedFare
  const deltaLabel =
    delta === 0
      ? 'Igual a tu tarifa'
      : delta > 0
        ? `+ ${formatPEN(delta)} sobre tu tarifa`
        : `${formatPEN(Math.abs(delta))} menos que tu tarifa`

  return (
    <article
      aria-labelledby={`offer-name-${offer.id}`}
      className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card animate-slide-up"
    >
      <div className="flex items-start gap-3">
        <Avatar name={offer.driverName} color={offer.avatarColor} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 id={`offer-name-${offer.id}`} className="truncate text-base font-semibold text-ink">
            {offer.driverName}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Stars rating={offer.rating} />
            <span className="text-xs text-muted">Conductor verificado</span>
          </div>
          <p className="mt-1 truncate text-sm text-muted">
            {offer.vehicle} · {offer.plate}
          </p>
        </div>
        <Badge tone="neutral" icon={<Clock3 aria-hidden="true" className="h-3.5 w-3.5" />}>
          {offer.etaMin} min
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-2 rounded-xl bg-surface2 px-3 py-2.5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Precio ofrecido
          </p>
          <p className="text-[28px] font-bold leading-tight text-ink">{formatPEN(offer.price)}</p>
        </div>
        <p className="text-xs font-medium text-muted">{deltaLabel}</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={onReject}>
          Rechazar
        </Button>
        <Button onClick={onAccept}>
          <Check aria-hidden="true" className="h-4 w-4" />
          Aceptar
        </Button>
      </div>
    </article>
  )
}
