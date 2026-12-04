import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Banknote,
  CarFront,
  CheckCircle2,
  Clock3,
  CreditCard,
  Flag,
  MapPin,
  MessageSquare,
  Phone,
  ReceiptText,
  Timer,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useToast } from '@/context/ToastContext'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Stars, StarRating } from '@/components/ui/Stars'
import { Field, TextAreaField } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { MapView } from '@/components/passenger/MapView'
import { RouteSummary } from '@/components/passenger/RouteSummary'
import { TripProgress } from '@/components/passenger/TripProgress'
import { CancelTripDialog } from '@/components/passenger/CancelTripDialog'
import { PaymentBadge, TripStatusBadge } from '@/components/ui/StatusBadges'
import { formatDateTime, formatDistance, formatPEN } from '@/utils/format'
import {
  stageProgress,
  stageRemainingSeconds,
} from '@/utils/flow'
import { STAGE_LABELS } from '@/types'
import { cn } from '@/utils/cn'

export function TripPage() {
  const navigate = useNavigate()
  const {
    flow,
    activeTrip,
    drivers,
    advanceStage,
    cancelTrip,
    rateTrip,
    finishFlow,
    setAutoAdvance,
  } = useApp()
  const { push } = useToast()

  const [cancelOpen, setCancelOpen] = useState(false)
  const [rating, setRating] = useState(activeTrip?.rating ?? 0)
  const [comment, setComment] = useState(activeTrip?.ratingComment ?? '')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (activeTrip?.rating) setRating(activeTrip.rating)
  }, [activeTrip?.rating])

  useEffect(() => {
    if (activeTrip?.ratingComment) setComment(activeTrip.ratingComment)
  }, [activeTrip?.ratingComment])

  // Refresca la posición del auto y el contador mientras el viaje está activo.
  // Con el avance pausado no hace falta repintar: la UI usa el reloj congelado.
  useEffect(() => {
    if (flow.status !== 'confirmed' || flow.autoAdvance === false) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 500)
    return () => clearInterval(timer)
  }, [flow.autoAdvance, flow.status])

  if (flow.status !== 'confirmed' && flow.status !== 'completed') {
    return <Navigate to="/app" replace />
  }
  if (!activeTrip) {
    return <Navigate to="/app" replace />
  }

  const driver = drivers.find((item) => item.id === activeTrip.driverId)
  const acceptedOffer = flow.offers.find((offer) => offer.status === 'accepted')
  const etaMin = acceptedOffer?.etaMin ?? 4

  const autoAdvance = flow.autoAdvance !== false
  const stageStartedAt = flow.stageStartedAt ?? activeTrip.updatedAt
  // Con la simulación pausada se usa el instante de pausa como reloj, de modo
  // que el auto y la barra quedan realmente detenidos.
  const pausedAt = flow.stagePausedAt
    ? new Date(flow.stagePausedAt).getTime()
    : null
  const clock = !autoAdvance && pausedAt != null ? pausedAt : now
  const progress = stageProgress(flow.stage, stageStartedAt, clock)
  const remainingSeconds = stageRemainingSeconds(flow.stage, stageStartedAt, clock)

  const stageLabel = STAGE_LABELS[flow.stage ?? 'arriving']
  const nextIcon = flow.stage === 'arriving' ? MapPin : flow.stage === 'arrived' ? CarFront : Flag
  const manualLabel =
    flow.stage === 'arriving'
      ? 'Simular llegada del conductor'
      : flow.stage === 'arrived'
        ? 'Iniciar viaje'
        : 'Finalizar viaje'
  const primaryAction = {
    label: autoAdvance ? 'Avanzar ahora' : manualLabel,
    icon: nextIcon,
  }
  const PrimaryIcon = primaryAction.icon

  const handleRate = () => {
    if (rating < 1) {
      push('Selecciona una calificación de 1 a 5 estrellas.', 'error')
      return
    }
    rateTrip(rating, comment)
  }

  if (flow.status === 'completed') {
    const durationMin =
      activeTrip.startedAt && activeTrip.completedAt
        ? Math.max(
            1,
            Math.round(
              (new Date(activeTrip.completedAt).getTime() -
                new Date(activeTrip.startedAt).getTime()) /
                60000,
            ),
          )
        : null

    return (
      <div className="space-y-4">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-success-bg text-success">
                <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Viaje finalizado
                </p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-ink">
                  Llegaste a tu destino
                </h1>
                <p className="mt-0.5 text-sm text-muted">
                  {activeTrip.code} · {formatDateTime(activeTrip.completedAt ?? activeTrip.updatedAt)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Total</p>
              <p className="text-[28px] font-bold leading-tight text-ink">
                {formatPEN(activeTrip.fare)}
              </p>
              <PaymentBadge method={activeTrip.paymentMethod} />
            </div>
          </div>

          <div className="grid gap-3 border-t border-ink/10 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
            <div className="rounded-xl bg-surface2 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Conductor</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {activeTrip.driverName ?? 'Sin asignar'}
              </p>
              {driver && <p className="text-xs text-muted">{driver.vehicle}</p>}
            </div>
            <div className="rounded-xl bg-surface2 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Recorrido</p>
              <p className="mt-1 text-sm font-semibold text-ink">{formatDistance(activeTrip.distanceKm)}</p>
              <p className="text-xs text-muted">
                {activeTrip.originName} → {activeTrip.destinationName}
              </p>
            </div>
            <div className="rounded-xl bg-surface2 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Duración</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {durationMin ? `${durationMin} min` : 'No registrada'}
              </p>
              <p className="text-xs text-muted">Tiempo simulado</p>
            </div>
            <div className="rounded-xl bg-surface2 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Pago</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {activeTrip.paymentMethod === 'en_linea' ? 'Aprobado (simulado)' : 'Registrado'}
              </p>
              <p className="text-xs text-muted">Sin cobro real</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <Card>
            <CardHeader
              title="Califica tu viaje"
              description="La valoración se guarda junto al viaje en el historial local."
            />
            <div className="px-4 py-4 sm:px-5">
              {activeTrip.rating ? (
                <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-success-bg px-3 py-2">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-success" />
                  <p className="text-sm font-semibold text-success">
                    Calificación registrada: {activeTrip.rating} de 5
                  </p>
                  <Stars rating={activeTrip.rating} showValue={false} className="ml-auto" />
                </div>
              ) : (
                <p className="mb-2 text-sm text-muted">
                  ¿Cómo fue tu experiencia? Selecciona de 1 a 5 estrellas.
                </p>
              )}

              <StarRating value={rating} onChange={setRating} />

              <div className="mt-3">
                <Field
                  id="rating-comment"
                  label="Comentario (opcional)"
                  hint="Máximo 240 caracteres. No se envía a ningún servidor."
                >
                  <TextAreaField
                    id="rating-comment"
                    value={comment}
                    maxLength={240}
                    placeholder="Cuéntanos cómo fue el viaje…"
                    aria-describedby="rating-comment-hint"
                    onChange={(event) => setComment(event.target.value)}
                  />
                </Field>
              </div>

              <Button className="mt-3" onClick={handleRate}>
                {activeTrip.rating ? 'Actualizar calificación' : 'Enviar calificación'}
              </Button>
            </div>
          </Card>

          <div className="space-y-4">
            <MapView
              originId={activeTrip.originId}
              destinationId={activeTrip.destinationId}
              className="h-56"
            />
            <Card className="p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                {activeTrip.paymentMethod === 'en_linea' ? (
                  <CreditCard aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Banknote aria-hidden="true" className="h-4 w-4" />
                )}
                {activeTrip.paymentMethod === 'en_linea'
                  ? 'Pago en línea simulado aprobado'
                  : 'Pago en efectivo registrado'}
              </p>
              <p className="mt-1 text-xs text-muted">
                Este prototipo no procesa pagos reales. El importe solo se refleja en los datos
                simulados.
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted">
                <ReceiptText aria-hidden="true" className="h-3.5 w-3.5" />
                Comprobante simulado {activeTrip.code}
              </p>
            </Card>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              finishFlow()
              navigate('/app')
            }}
          >
            Volver al inicio
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              finishFlow()
              navigate('/app/historial')
            }}
          >
            Ver historial
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={`Viaje ${activeTrip.code}`}
        title="Tu viaje está confirmado"
        description="La simulación avanza automáticamente: el auto recorre la ruta y cambia de estado. Puedes adelantar el siguiente estado o pausar el avance."
        actions={<TripStatusBadge status={activeTrip.status} />}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="space-y-4">
          <MapView
            originId={activeTrip.originId}
            destinationId={activeTrip.destinationId}
            driverProgress={progress}
            driverStage={flow.stage ?? null}
            className="h-56 lg:h-72"
          />

          <Card>
            <div className="p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <Avatar
                  name={activeTrip.driverName ?? 'Conductor'}
                  color={driver?.avatarColor}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-lg font-semibold text-ink">
                      {activeTrip.driverName ?? 'Conductor asignado'}
                    </h2>
                    <Badge tone="brand" icon={<Clock3 aria-hidden="true" className="h-3.5 w-3.5" />}>
                      Llega en ~{etaMin} min
                    </Badge>
                  </div>
                  {driver && <Stars rating={driver.rating} className="mt-0.5" />}
                  <p className="mt-1 text-sm text-muted">
                    {driver?.vehicle ?? 'Vehículo simulado'} · {driver?.plate ?? 'Placa demo'}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    push(`Llamada simulada a ${activeTrip.driverName ?? 'el conductor'}.`, 'info')
                  }
                >
                  <Phone aria-hidden="true" className="h-4 w-4" />
                  Llamar
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    push(`Mensaje simulado enviado a ${activeTrip.driverName ?? 'el conductor'}.`, 'info')
                  }
                >
                  <MessageSquare aria-hidden="true" className="h-4 w-4" />
                  Mensaje
                </Button>
              </div>

              <div className="mt-4 rounded-xl border border-ink/10 bg-surface2 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Estado actual
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">{stageLabel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-muted">Auto</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoAdvance}
                      aria-label="Avance automático del recorrido"
                      onClick={() => setAutoAdvance(!autoAdvance)}
                      className={cn(
                        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                        autoAdvance ? 'bg-brand-strong' : 'bg-ink/20',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
                          autoAdvance ? 'translate-x-6' : 'translate-x-1',
                        )}
                      />
                    </button>
                  </div>
                </div>

                <div
                  className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
                  role="progressbar"
                  aria-label="Avance de la etapa actual"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                >
                  <div
                    className="h-full rounded-full bg-brand-strong transition-[width] duration-500 ease-linear"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>

                <p className="mt-1.5 text-xs text-muted">
                  {autoAdvance
                    ? `El auto avanza solo por la ruta. Próximo estado en ~${remainingSeconds} s.`
                    : 'Avance automático pausado. Usa el botón para pasar al siguiente estado.'}
                </p>
              </div>

              <Button size="lg" fullWidth className="mt-3" onClick={advanceStage}>
                <PrimaryIcon aria-hidden="true" className="h-4 w-4" />
                {primaryAction.label}
              </Button>
              <Button
                variant="outline"
                fullWidth
                className="mt-2 border-danger/30 text-danger-strong hover:bg-danger/5"
                onClick={() => setCancelOpen(true)}
              >
                <XCircle aria-hidden="true" className="h-4 w-4" />
                Cancelar viaje
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Progreso del viaje" description="Estados simulados del servicio." />
            <div className="px-4 py-4">
              <TripProgress stage={flow.stage} completed={false} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Detalles del viaje" />
            <div className="space-y-3 px-4 py-4">
              <RouteSummary
                originName={activeTrip.originName}
                destinationName={activeTrip.destinationName}
                distanceKm={activeTrip.distanceKm}
              />
              <div className="flex items-center justify-between rounded-xl bg-surface2 px-3 py-2">
                <span className="text-sm text-muted">Tarifa acordada</span>
                <strong className="text-lg text-ink">{formatPEN(activeTrip.fare)}</strong>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <PaymentBadge method={activeTrip.paymentMethod} />
                <Badge tone="neutral" icon={<Timer aria-hidden="true" className="h-3.5 w-3.5" />}>
                  {activeTrip.distanceKm.toFixed(1)} km
                </Badge>
              </div>
              <p className="text-xs text-muted">
                Solicitud creada: {formatDateTime(activeTrip.createdAt)}
              </p>
            </div>
          </Card>
        </div>
      </div>

      <CancelTripDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={(reason) => {
          setCancelOpen(false)
          cancelTrip(reason)
          navigate('/app')
        }}
        title="¿Cancelar el viaje confirmado?"
        description="El conductor será liberado y se registrará una incidencia para seguimiento administrativo."
        confirmLabel="Sí, cancelar viaje"
      />
    </div>
  )
}
