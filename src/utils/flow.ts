import type { FlowState, TripStage } from '@/types'

export function flowPath(flow: FlowState): string {
  switch (flow.status) {
    case 'searching':
      return '/app/buscando'
    case 'offers':
      return '/app/ofertas'
    case 'confirmed':
    case 'completed':
      return '/app/viaje'
    default:
      return '/app'
  }
}

export const STAGE_ORDER: TripStage[] = ['arriving', 'arrived', 'in_trip']

/** Duración simulada de cada etapa; también define la velocidad del auto. */
export const STAGE_DURATION_MS: Record<TripStage, number> = {
  arriving: 8000,
  arrived: 4000,
  in_trip: 14000,
}

export function stageIndex(stage: TripStage | undefined): number {
  if (!stage) return -1
  return STAGE_ORDER.indexOf(stage)
}

/**
 * Progreso de 0 a 1 dentro de la etapa actual. Se usa para mover el auto por
 * la ruta y para la barra de avance de la simulación.
 */
export function stageProgress(
  stage: TripStage | undefined,
  startedAt: string | undefined,
  now: number,
): number {
  if (!stage || !startedAt) return 0
  const duration = STAGE_DURATION_MS[stage]
  if (duration <= 0) return 0
  const started = new Date(startedAt).getTime()
  if (!Number.isFinite(started)) return 0
  return Math.min(1, Math.max(0, (now - started) / duration))
}

/** Segundos restantes de la etapa actual, redondeados hacia arriba. */
export function stageRemainingSeconds(
  stage: TripStage | undefined,
  startedAt: string | undefined,
  now: number,
): number {
  if (!stage) return 0
  const duration = STAGE_DURATION_MS[stage]
  const elapsed = duration * stageProgress(stage, startedAt, now)
  return Math.max(0, Math.ceil((duration - elapsed) / 1000))
}

/**
 * Reanuda una etapa pausada conservando el avance previo. Devuelve la nueva
 * marca de inicio desplazada por el tiempo que duró la pausa.
 */
export function resumeStageStartedAt(
  startedAt: string | undefined,
  pausedAt: string | undefined,
  now: number,
): string {
  const started = startedAt ? new Date(startedAt).getTime() : now
  const paused = pausedAt ? new Date(pausedAt).getTime() : now
  if (!Number.isFinite(started) || !Number.isFinite(paused)) {
    return new Date(now).toISOString()
  }
  const elapsed = Math.min(Math.max(0, paused - started), Math.max(0, now - started))
  return new Date(now - elapsed).toISOString()
}

export function isFlowActive(flow: FlowState): boolean {
  return flow.status !== 'idle'
}
