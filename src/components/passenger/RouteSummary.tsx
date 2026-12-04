import { cn } from '@/utils/cn'

interface RouteSummaryProps {
  originName: string
  destinationName: string
  distanceKm?: number
  className?: string
}

export function RouteSummary({
  originName,
  destinationName,
  distanceKm,
  className,
}: RouteSummaryProps) {
  return (
    <div className={cn('flex gap-3', className)}>
      <div className="flex flex-col items-center pt-1.5" aria-hidden="true">
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-brand" />
        <span className="my-1 w-px flex-1 bg-ink/20" />
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-white" />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Origen</p>
          <p className="truncate text-sm font-semibold text-ink">{originName}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Destino</p>
          <p className="truncate text-sm font-semibold text-ink">{destinationName}</p>
        </div>
        {distanceKm !== undefined && (
          <p className="text-xs text-muted">Distancia aproximada: {distanceKm.toFixed(1)} km</p>
        )}
      </div>
    </div>
  )
}
