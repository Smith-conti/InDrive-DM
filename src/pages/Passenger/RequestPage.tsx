import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowDownUp,
  Banknote,
  CarFront,
  CreditCard,
  Info,
  Lightbulb,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { LOCATIONS, getLocation } from '@/data/locations'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Field, SelectField } from '@/components/ui/Field'
import { FareStepper } from '@/components/passenger/FareStepper'
import { MapView } from '@/components/passenger/MapView'
import { RouteSummary } from '@/components/passenger/RouteSummary'
import type { PaymentMethod } from '@/types'
import { MIN_FARE_CENTS, clampFare, suggestedFareCents } from '@/utils/fare'
import { formatPEN } from '@/utils/format'
import { routeDistanceKm } from '@/utils/geo'
import { flowPath } from '@/utils/flow'
import { sortTripsNewestFirst } from '@/utils/trips'
import { cn } from '@/utils/cn'

type FieldErrors = Partial<Record<'origin' | 'destination' | 'fare', string>>

export function RequestPage() {
  const navigate = useNavigate()
  const { flow, trips, publishRequest } = useApp()

  const [originId, setOriginId] = useState('')
  const [destinationId, setDestinationId] = useState('')
  const [fare, setFare] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo')
  const [errors, setErrors] = useState<FieldErrors>({})

  const origin = getLocation(originId)
  const destination = getLocation(destinationId)
  const distanceKm =
    origin && destination && origin.id !== destination.id
      ? routeDistanceKm(origin, destination)
      : 0
  const suggestedFare = distanceKm > 0 ? suggestedFareCents(distanceKm) : 0

  useEffect(() => {
    if (distanceKm > 0) setFare(suggestedFareCents(distanceKm))
  }, [distanceKm])

  const recentDestinations = useMemo(() => {
    const seen = new Set<string>()
    return sortTripsNewestFirst(
      trips.filter(
        (trip) => trip.passengerName === 'Pasajero demo' && trip.status === 'finalizado',
      ),
    )
      .filter((trip) => {
        if (seen.has(trip.destinationId)) return false
        seen.add(trip.destinationId)
        return true
      })
      .slice(0, 3)
  }, [trips])

  if (flow.status !== 'idle') {
    return <Navigate to={flowPath(flow)} replace />
  }

  const clearError = (key: keyof FieldErrors) => {
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    if (!originId) next.origin = 'Selecciona el punto de origen.'
    if (!destinationId) next.destination = 'Selecciona el destino.'
    if (originId && destinationId && originId === destinationId) {
      next.destination = 'El destino debe ser distinto del origen.'
    }
    if (!Number.isFinite(fare) || fare <= 0) {
      next.fare = 'Ingresa una tarifa mayor a cero.'
    } else if (fare < MIN_FARE_CENTS) {
      next.fare = `La tarifa mínima es ${formatPEN(MIN_FARE_CENTS)}.`
    }
    return next
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstKey = Object.keys(nextErrors)[0]
      document.getElementById(firstKey)?.focus()
      return
    }
    publishRequest({
      originId,
      destinationId,
      fare: clampFare(fare),
      paymentMethod,
    })
    navigate('/app/buscando')
  }

  const handleSwap = () => {
    setOriginId(destinationId)
    setDestinationId(originId)
    setErrors({})
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-4">
        <div className="lg:hidden">
          <MapView
            originId={originId || undefined}
            destinationId={destinationId || undefined}
            className="h-56"
          />
        </div>

        <Card>
          <div className="border-b border-ink/10 px-4 py-4 sm:px-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Solicitud de viaje
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">¿A dónde vamos?</h1>
            <p className="mt-1 text-sm text-muted">
              Elige origen, destino y propone una tarifa. Los conductores responderán con sus
              ofertas.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 px-4 py-4 sm:px-5">
            <Field
              id="origin"
              label="Origen"
              required
              error={errors.origin}
              hint="Punto de recojo dentro de Cusco."
            >
              <SelectField
                id="origin"
                value={originId}
                invalid={Boolean(errors.origin)}
                aria-describedby={errors.origin ? 'origin-error' : 'origin-hint'}
                onChange={(event) => {
                  setOriginId(event.target.value)
                  clearError('origin')
                  clearError('destination')
                }}
              >
                <option value="">Selecciona el origen</option>
                {LOCATIONS.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </SelectField>
            </Field>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Intercambiar origen y destino"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-3 text-xs font-semibold text-ink hover:bg-surface2"
              >
                <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5" />
                Intercambiar
              </button>
            </div>

            <Field
              id="destination"
              label="Destino"
              required
              error={errors.destination}
              hint="Puedes elegir un destino frecuente debajo."
            >
              <SelectField
                id="destination"
                value={destinationId}
                invalid={Boolean(errors.destination)}
                aria-describedby={
                  errors.destination ? 'destination-error' : 'destination-hint'
                }
                onChange={(event) => {
                  setDestinationId(event.target.value)
                  clearError('destination')
                }}
              >
                <option value="">Selecciona el destino</option>
                {LOCATIONS.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </SelectField>
            </Field>

            {recentDestinations.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                  Destinos frecuentes
                </p>
                <div className="flex flex-wrap gap-2">
                  {recentDestinations.map((trip) => (
                    <button
                      key={trip.id}
                      type="button"
                      onClick={() => {
                        setDestinationId(trip.destinationId)
                        clearError('destination')
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-ink/15 bg-white px-3 text-xs font-semibold text-ink hover:bg-surface2"
                    >
                      <MapPin aria-hidden="true" className="h-3 w-3" />
                      {trip.destinationName}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Field
              id="fare"
              label="Tarifa propuesta (S/)"
              required
              error={errors.fare}
              hint={
                suggestedFare > 0
                  ? `Sugerencia para ${distanceKm.toFixed(1)} km: ${formatPEN(suggestedFare)}. Puedes ajustarla con los botones o escribiendo el monto.`
                  : 'Selecciona origen y destino para ver una tarifa sugerida.'
              }
            >
              <FareStepper
                id="fare"
                value={fare}
                onChange={(value) => {
                  setFare(value)
                  clearError('fare')
                }}
                invalid={Boolean(errors.fare)}
                describedBy={errors.fare ? 'fare-error' : 'fare-hint'}
              />
            </Field>

            {suggestedFare > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface2 px-3 py-2">
                <span className="text-xs text-muted">
                  Distancia aproximada: <strong className="text-ink">{distanceKm.toFixed(1)} km</strong>
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setFare(suggestedFare)
                    clearError('fare')
                  }}
                >
                  <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                  Usar sugerida
                </Button>
              </div>
            )}

            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ink">Método de pago</legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    {
                      value: 'efectivo' as const,
                      label: 'Efectivo',
                      detail: 'Pagas al conductor',
                      icon: Banknote,
                    },
                    {
                      value: 'en_linea' as const,
                      label: 'Pago en línea',
                      detail: 'Simulado, sin cobro real',
                      icon: CreditCard,
                    },
                  ] as const
                ).map((option) => (
                  <label
                    key={option.value}
                    className={cn(
                      'flex cursor-pointer items-start gap-2 rounded-xl border p-3 transition-colors',
                      paymentMethod === option.value
                        ? 'border-ink bg-brand/15'
                        : 'border-ink/15 bg-white hover:border-ink/30',
                    )}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.value}
                      checked={paymentMethod === option.value}
                      onChange={() => setPaymentMethod(option.value)}
                      className="mt-0.5 h-4 w-4 accent-ink"
                    />
                    <span>
                      <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                        <option.icon aria-hidden="true" className="h-3.5 w-3.5" />
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">{option.detail}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <Button type="submit" size="lg" fullWidth>
              <CarFront aria-hidden="true" className="h-4 w-4" />
              Solicitar viaje
            </Button>
            <p className="text-center text-xs text-muted">
              No se realizará ningún cobro. La solicitud se guarda solo en este navegador.
            </p>
          </form>
        </Card>

        <div className="flex items-start gap-2.5 rounded-xl border border-ink/10 bg-white p-3 text-sm text-muted">
          <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" />
          <p>
            Si tu tarifa es baja, algunos conductores no responderán. Puedes ajustarla y recibir
            nuevas ofertas durante la negociación.
          </p>
        </div>
      </div>

      <div className="hidden space-y-4 lg:sticky lg:top-20 lg:block">
        <MapView
          originId={originId || undefined}
          destinationId={destinationId || undefined}
          className="h-[420px]"
        />

        <Card>
          <CardHeader
            title="Resumen de la ruta"
            description="Ubicaciones predefinidas de Cusco, sin geocodificación externa."
            action={<Badge tone="neutral">Simulado</Badge>}
          />
          <div className="px-4 py-4 sm:px-5">
            {origin && destination && origin.id !== destination.id ? (
              <>
                <RouteSummary
                  originName={origin.name}
                  destinationName={destination.name}
                  distanceKm={distanceKm}
                />
                <div className="mt-4 flex items-center justify-between rounded-xl bg-surface2 px-3 py-2 text-sm">
                  <span className="text-muted">Tarifa propuesta</span>
                  <strong className="text-lg text-ink">{formatPEN(fare)}</strong>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-2 text-sm text-muted">
                <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <p>Selecciona un origen y un destino para ver la distancia y la tarifa sugerida.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
