import {
  Banknote,
  CheckCircle2,
  CircleDot,
  Clock3,
  CreditCard,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import {
  INCIDENT_STATUS_LABELS,
  PAYMENT_LABELS,
  TRIP_STATUS_LABELS,
  type IncidentStatus,
  type PaymentMethod,
  type TripStatus,
} from '@/types'

export function TripStatusBadge({ status }: { status: TripStatus }) {
  const config = {
    pendiente: { tone: 'warning' as const, icon: Clock3 },
    confirmado: { tone: 'info' as const, icon: CircleDot },
    finalizado: { tone: 'success' as const, icon: CheckCircle2 },
    cancelado: { tone: 'danger' as const, icon: XCircle },
  }[status]
  const Icon = config.icon

  return (
    <Badge tone={config.tone} icon={<Icon aria-hidden="true" className="h-3.5 w-3.5" />}>
      {TRIP_STATUS_LABELS[status]}
    </Badge>
  )
}

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  const config = {
    pendiente: { tone: 'warning' as const, icon: Clock3 },
    en_revision: { tone: 'info' as const, icon: CircleDot },
    resuelto: { tone: 'success' as const, icon: CheckCircle2 },
  }[status]
  const Icon = config.icon

  return (
    <Badge tone={config.tone} icon={<Icon aria-hidden="true" className="h-3.5 w-3.5" />}>
      {INCIDENT_STATUS_LABELS[status]}
    </Badge>
  )
}

export function PaymentBadge({ method }: { method: PaymentMethod }) {
  const Icon = method === 'efectivo' ? Banknote : CreditCard

  return (
    <Badge tone={method === 'efectivo' ? 'neutral' : 'info'} icon={<Icon aria-hidden="true" className="h-3.5 w-3.5" />}>
      {PAYMENT_LABELS[method]}
    </Badge>
  )
}
