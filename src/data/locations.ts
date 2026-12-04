import type { LocationPoint } from '@/types'

/**
 * Ubicaciones predefinidas de Cusco. Evitan depender de servicios externos de
 * geocodificación y mantienen la demo funcionando sin claves de API.
 */
export const LOCATIONS: LocationPoint[] = [
  {
    id: 'plaza-armas',
    name: 'Plaza de Armas',
    address: 'Centro histórico, Cusco',
    lat: -13.5167,
    lng: -71.9789,
  },
  {
    id: 'universidad-continental',
    name: 'Universidad Continental',
    address: 'Av. Tacna, Cusco',
    lat: -13.5245,
    lng: -71.9595,
  },
  {
    id: 'aeropuerto',
    name: 'Aeropuerto Velasco Astete',
    address: 'Av. Velasco Astete, Cusco',
    lat: -13.5358,
    lng: -71.9388,
  },
  {
    id: 'terminal-terrestre',
    name: 'Terminal Terrestre',
    address: 'Av. Valle Sagrado, Cusco',
    lat: -13.5325,
    lng: -71.951,
  },
  {
    id: 'mercado-san-pedro',
    name: 'Mercado de San Pedro',
    address: 'Calle Tupac Amaru, Cusco',
    lat: -13.5195,
    lng: -71.9822,
  },
  {
    id: 'sacsayhuaman',
    name: 'Sacsayhuamán',
    address: 'Zona arqueológica, Cusco',
    lat: -13.5097,
    lng: -71.982,
  },
  {
    id: 'qorikancha',
    name: 'Qorikancha',
    address: 'Av. El Sol, Cusco',
    lat: -13.5202,
    lng: -71.9762,
  },
  {
    id: 'estadio-garcilaso',
    name: 'Estadio Garcilaso',
    address: 'Av. Garcilaso, Cusco',
    lat: -13.5248,
    lng: -71.9665,
  },
  {
    id: 'real-plaza',
    name: 'Real Plaza Cusco',
    address: 'Av. Collasuyo, Cusco',
    lat: -13.5175,
    lng: -71.9645,
  },
  {
    id: 'estacion-wanchaq',
    name: 'Estación Wanchaq',
    address: 'Av. Pachacutec, Cusco',
    lat: -13.5295,
    lng: -71.959,
  },
]

export function getLocation(id: string): LocationPoint | undefined {
  return LOCATIONS.find((location) => location.id === id)
}

export const CUSCO_CENTER = { lat: -13.5226, lng: -71.9673 }
