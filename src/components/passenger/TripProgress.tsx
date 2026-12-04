import { CarFront, Flag, MapPin, Navigation } from 'lucide-react'
import type { TripStage } from '@/types'
import { cn } from '@/utils/cn'
import { stageIndex } from '@/utils/flow'

interface TripProgressProps {
  stage: TripStage | undefined
  completed: boolean
}

const STEPS = [
  { key: 'arriving', label: 'Conductor en camino', icon: Navigation },
  { key: 'arrived', label: 'En el punto de recogida', icon: MapPin },
  { key: 'in_trip', label: 'Viaje en curso', icon: CarFront },
  { key: 'completed', label: 'Viaje finalizado', icon: Flag },
] as const

export function TripProgress({ stage, completed }: TripProgressProps) {
  const currentIndex = stageIndex(stage)
  const doneCount = completed ? STEPS.length : Math.max(0, currentIndex)
  const activeIndex = completed ? -1 : currentIndex

  return (
    <ol className="space-y-0" aria-label="Progreso del viaje">
      {STEPS.map((step, index) => {
        const isDone = index < doneCount
        const isActive = index === activeIndex && !completed
        const Icon = step.icon

        return (
          <li key={step.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'grid h-8 w-8 shrink-0 place-items-center rounded-full border-2',
                  isDone && 'border-brand-strong bg-brand text-ink',
                  isActive && 'border-ink bg-ink text-brand',
                  !isDone && !isActive && 'border-ink/20 bg-white text-muted',
                )}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn('my-1 h-6 w-0.5', isDone ? 'bg-brand-strong' : 'bg-ink/15')}
                />
              )}
            </div>
            <div className="pb-4 pt-1">
              <p
                className={cn(
                  'text-sm font-semibold',
                  isDone || isActive ? 'text-ink' : 'text-muted',
                )}
                aria-current={isActive ? 'step' : undefined}
              >
                {step.label}
              </p>
              {isActive && (
                <p className="text-xs text-muted">Estado actual de la simulación</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
