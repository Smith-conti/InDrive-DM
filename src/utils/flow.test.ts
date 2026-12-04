import { describe, expect, it } from 'vitest'
import type { FlowState } from '@/types'
import {
  STAGE_DURATION_MS,
  flowPath,
  resumeStageStartedAt,
  stageIndex,
  stageProgress,
  stageRemainingSeconds,
} from '@/utils/flow'
import { nextIncidentCode, nextTripCode } from '@/utils/id'

const idle: FlowState = { status: 'idle', offers: [], revealed: 0 }

describe('máquina de estados del flujo', () => {
  it('dirige cada estado a su ruta', () => {
    expect(flowPath(idle)).toBe('/app')
    expect(flowPath({ ...idle, status: 'searching', tripId: 't1' })).toBe('/app/buscando')
    expect(flowPath({ ...idle, status: 'offers', tripId: 't1' })).toBe('/app/ofertas')
    expect(flowPath({ ...idle, status: 'confirmed', tripId: 't1' })).toBe('/app/viaje')
    expect(flowPath({ ...idle, status: 'completed', tripId: 't1' })).toBe('/app/viaje')
  })

  it('ordena las etapas del viaje', () => {
    expect(stageIndex('arriving')).toBe(0)
    expect(stageIndex('arrived')).toBe(1)
    expect(stageIndex('in_trip')).toBe(2)
    expect(stageIndex(undefined)).toBe(-1)
  })
})

describe('avance automático de la simulación', () => {
  const start = '2026-05-10T12:00:00.000Z'
  const startMs = new Date(start).getTime()

  it('calcula el progreso de la etapa y lo limita entre 0 y 1', () => {
    expect(stageProgress('arriving', start, startMs)).toBe(0)
    expect(
      stageProgress('arriving', start, startMs + STAGE_DURATION_MS.arriving / 2),
    ).toBeCloseTo(0.5)
    expect(
      stageProgress('arriving', start, startMs + STAGE_DURATION_MS.arriving * 3),
    ).toBe(1)
    expect(stageProgress('arriving', start, startMs - 1000)).toBe(0)
    expect(stageProgress(undefined, start, startMs)).toBe(0)
  })

  it('calcula los segundos restantes de la etapa', () => {
    expect(stageRemainingSeconds('arriving', start, startMs)).toBe(8)
    expect(stageRemainingSeconds('arriving', start, startMs + 4000)).toBe(4)
    expect(stageRemainingSeconds('arriving', start, startMs + 60000)).toBe(0)
  })

  it('congela el avance durante la pausa y lo reanuda en el mismo punto', () => {
    const pausedAt = startMs + 3000
    // La UI usa el instante de pausa como reloj: el progreso queda congelado.
    const frozen = stageProgress('arriving', start, pausedAt)
    expect(frozen).toBeCloseTo(3 / 8)

    // Al reanudar, la marca se desplaza para conservar el 37.5 % recorrido.
    const resumedAt = pausedAt + 20000
    const resumed = resumeStageStartedAt(start, new Date(pausedAt).toISOString(), resumedAt)
    expect(stageProgress('arriving', resumed, resumedAt)).toBeCloseTo(3 / 8)
    expect(stageRemainingSeconds('arriving', resumed, resumedAt)).toBe(5)
  })
})

describe('códigos del demo', () => {
  it('genera códigos de viaje consecutivos', () => {
    expect(nextTripCode([], new Date('2026-05-10T12:00:00.000Z'))).toBe('TRP-2026-0001')
    expect(
      nextTripCode([{ code: 'TRP-2026-0001' }], new Date('2026-05-10T12:00:00.000Z')),
    ).toBe('TRP-2026-0002')
  })

  it('genera códigos de incidencia consecutivos', () => {
    expect(nextIncidentCode([], new Date('2026-05-10T12:00:00.000Z'))).toBe('INC-2026-001')
    expect(
      nextIncidentCode([{ code: 'INC-2026-001' }], new Date('2026-05-10T12:00:00.000Z')),
    ).toBe('INC-2026-002')
  })
})
