import { Link, NavLink, Outlet } from 'react-router-dom'
import { CarFront, CircleHelp, History, LayoutDashboard } from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandMark'
import { useApp } from '@/context/AppContext'
import { cn } from '@/utils/cn'

const NAV_ITEMS = [
  { to: '/app', end: true, label: 'Solicitar', icon: CarFront },
  { to: '/app/historial', label: 'Historial', icon: History },
  { to: '/app/ayuda', label: 'Ayuda', icon: CircleHelp },
]

function navClass({ isActive }: { isActive: boolean }): string {
  return cn(
    'flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors',
    isActive ? 'bg-brand/30 text-ink' : 'text-muted hover:bg-surface2 hover:text-ink',
  )
}

export function PassengerLayout() {
  const { flow } = useApp()
  const activeTrip = flow.status === 'confirmed' || flow.status === 'completed'

  return (
    <div className="flex min-h-dvh flex-col bg-surface2">
      <a href="#main" className="skip-link">
        Saltar al contenido principal
      </a>

      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg"
            aria-label="inDrive Demo HCI, volver al inicio"
          >
            <BrandMark />
            <span className="hidden sm:block">
              <span className="block text-sm font-bold leading-tight text-ink">
                inDrive — Demo HCI
              </span>
              <span className="block text-xs text-muted">Módulo del pasajero</span>
            </span>
          </Link>

          <nav aria-label="Navegación del pasajero" className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={activeTrip && item.to === '/app' ? '/app/viaje' : item.to}
                end={item.end}
                className={navClass}
              >
                <item.icon aria-hidden="true" className="h-4 w-4" />
                <span className="hidden md:inline">{item.label}</span>
              </NavLink>
            ))}
            <Link
              to="/admin"
              className="ml-1 hidden min-h-11 items-center gap-2 rounded-xl border border-ink/15 px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface2 sm:flex"
            >
              <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
              Panel admin
            </Link>
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-28 sm:px-6 sm:py-6 md:pb-10">
        <Outlet />
      </main>

      <footer className="hidden border-t border-ink/10 bg-white px-4 py-5 md:block">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p>
            Prototipo académico no oficial. Todos los viajes y pagos son simulados.
          </p>
          <p>Universidad Continental · Análisis y Diseño de Software · Semana 13</p>
        </div>
      </footer>

      <nav
        aria-label="Navegación inferior del pasajero"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={activeTrip && item.to === '/app' ? '/app/viaje' : item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-semibold',
                  isActive ? 'text-ink' : 'text-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'grid h-8 w-12 place-items-center rounded-full',
                      isActive && 'bg-brand/40',
                    )}
                  >
                    <item.icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
          <Link
            to="/admin"
            className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-semibold text-muted"
          >
            <span className="grid h-8 w-12 place-items-center rounded-full">
              <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
            </span>
            Admin
          </Link>
        </div>
      </nav>
    </div>
  )
}
