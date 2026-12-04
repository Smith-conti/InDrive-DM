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

export function stageIndex(stage: TripStage | undefined): number {
  if (!stage) return -1
  return STAGE_ORDER.indexOf(stage)
}

export function isFlowActive(flow: FlowState): boolean {
  return flow.status !== 'idle'
}
