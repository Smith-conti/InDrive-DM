import { describe, expect, it } from 'vitest'
import type { FlowState } from '@/types'
import { flowPath, stageIndex } from '@/utils/flow'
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
