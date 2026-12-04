import { describe, expect, it } from 'vitest'
import {
  MAX_FARE_CENTS,
  MIN_FARE_CENTS,
  adjustFare,
  clampFare,
  suggestedFareCents,
} from '@/utils/fare'
import { haversineKm, routeDistanceKm } from '@/utils/geo'
import { formatPEN } from '@/utils/format'

describe('cálculo de tarifas', () => {
  it('aplica la tarifa base mínima', () => {
    expect(suggestedFareCents(0)).toBe(MIN_FARE_CENTS)
    expect(suggestedFareCents(0.2)).toBe(MIN_FARE_CENTS)
  })

  it('calcula base + costo por kilómetro', () => {
    expect(suggestedFareCents(1)).toBe(520)
    expect(suggestedFareCents(5)).toBe(1400)
  })

  it('redondea la sugerencia a diez céntimos', () => {
    const fare = suggestedFareCents(2.37)
    expect(fare % 10).toBe(0)
  })

  it('limita la tarifa entre el mínimo y el máximo', () => {
    expect(clampFare(-500)).toBe(MIN_FARE_CENTS)
    expect(clampFare(1)).toBe(MIN_FARE_CENTS)
    expect(clampFare(999999)).toBe(MAX_FARE_CENTS)
  })

  it('ajusta la tarifa en pasos de cincuenta céntimos sin salir del rango', () => {
    expect(adjustFare(500, 1)).toBe(550)
    expect(adjustFare(500, -1)).toBe(MIN_FARE_CENTS)
    expect(adjustFare(MAX_FARE_CENTS, 1)).toBe(MAX_FARE_CENTS)
  })

  it('formatea céntimos como soles peruanos', () => {
    expect(formatPEN(850)).toContain('8.50')
    expect(formatPEN(1400)).toContain('14.00')
  })
})

describe('geografía simulada', () => {
  const plaza = { lat: -13.5167, lng: -71.9789 }
  const aeropuerto = { lat: -13.5358, lng: -71.9388 }

  it('calcula una distancia positiva entre dos puntos', () => {
    expect(haversineKm(plaza, aeropuerto)).toBeGreaterThan(0)
  })

  it('la distancia de recorrido urbano es mayor que la línea recta', () => {
    expect(routeDistanceKm(plaza, aeropuerto)).toBeGreaterThan(haversineKm(plaza, aeropuerto))
  })

  it('nunca devuelve una ruta menor a 0.6 km', () => {
    expect(routeDistanceKm(plaza, { lat: plaza.lat, lng: plaza.lng })).toBeGreaterThanOrEqual(0.6)
  })
})
