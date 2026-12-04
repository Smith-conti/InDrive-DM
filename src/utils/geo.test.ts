import { describe, expect, it } from 'vitest'
import { pointAlongPath } from '@/utils/geo'

const path: Array<[number, number]> = [
  [-13.5167, -71.9789],
  [-13.5167, -71.9689],
  [-13.5067, -71.9689],
]

describe('punto a lo largo de una ruta', () => {
  it('devuelve null para una ruta vacía', () => {
    expect(pointAlongPath([], 0.5)).toBeNull()
  })

  it('devuelve el único punto disponible', () => {
    expect(pointAlongPath([[-13.5167, -71.9789]], 0.5)).toEqual({
      lat: -13.5167,
      lng: -71.9789,
    })
  })

  it('respeta los extremos de la ruta', () => {
    expect(pointAlongPath(path, 0)).toEqual({ lat: path[0][0], lng: path[0][1] })
    expect(pointAlongPath(path, 1)).toEqual({
      lat: path[path.length - 1][0],
      lng: path[path.length - 1][1],
    })
    expect(pointAlongPath(path, -5)).toEqual({ lat: path[0][0], lng: path[0][1] })
    expect(pointAlongPath(path, 5)).toEqual({
      lat: path[path.length - 1][0],
      lng: path[path.length - 1][1],
    })
  })

  it('recorre los segmentos intermedios en lugar de cortar en recta', () => {
    const middle = pointAlongPath(path, 0.5)
    expect(middle).not.toBeNull()
    expect(middle!.lat).toBeCloseTo(path[1][0], 2)
    expect(middle!.lng).toBeCloseTo(path[1][1], 2)
  })
})
