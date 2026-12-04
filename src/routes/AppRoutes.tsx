import { Route, Routes } from 'react-router-dom'
import { PassengerLayout } from '@/components/layout/PassengerLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { HomePage } from '@/pages/Home/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RequestPage } from '@/pages/Passenger/RequestPage'
import { SearchingPage } from '@/pages/Passenger/SearchingPage'
import { OffersPage } from '@/pages/Passenger/OffersPage'
import { TripPage } from '@/pages/Passenger/TripPage'
import { HistoryPage } from '@/pages/Passenger/HistoryPage'
import { HelpPage } from '@/pages/Passenger/HelpPage'
import { OverviewPage } from '@/pages/Admin/OverviewPage'
import { TripsPage } from '@/pages/Admin/TripsPage'
import { DriversPage } from '@/pages/Admin/DriversPage'
import { IncidentsPage } from '@/pages/Admin/IncidentsPage'
import { SettingsPage } from '@/pages/Admin/SettingsPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/app" element={<PassengerLayout />}>
        <Route index element={<RequestPage />} />
        <Route path="buscando" element={<SearchingPage />} />
        <Route path="ofertas" element={<OffersPage />} />
        <Route path="viaje" element={<TripPage />} />
        <Route path="historial" element={<HistoryPage />} />
        <Route path="ayuda" element={<HelpPage />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="viajes" element={<TripsPage />} />
        <Route path="conductores" element={<DriversPage />} />
        <Route path="incidencias" element={<IncidentsPage />} />
        <Route path="configuracion" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
