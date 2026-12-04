import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CarFront,
  LayoutDashboard,
  Menu,
  Route,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandMark'
import { AdminRequestAlerts } from '@/components/admin/AdminRequestAlerts'
import { Badge } from '@/components/ui/Badge'
import { useApp } from '@/context/AppContext'
import { cn } from '@/utils/cn'

const NAV_ITEMS = [
  { to: '/admin', end: true, label: 'Resumen', icon: LayoutDashboard },
  { to: '/admin/viajes', label: 'Gestión de viajes', icon: Route },
  { to: '/admin/conductores', label: 'Conductores', icon: Users },
  { to: '/admin/incidencias', label: 'Incidencias', icon: AlertTriangle },
  { to: '/admin/configuracion', label: 'Configuración', icon: Settings },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { trips } = useApp()
  const pendingCount = trips.filter((trip) => trip.status === 'pendiente').length

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-ink/10 px-4 py-4">
        <BrandMark />
        <div>
          <p className="text-sm font-bold leading-tight text-ink">inDrive — Demo HCI</p>
          <p className="text-xs text-muted">Panel administrativo</p>
        </div>
      </div>

      <div className="px-3 py-3">
        <Badge tone="brand" icon={<ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />}>
          Datos simulados
        </Badge>
      </div>

      <nav aria-label="Navegación administrativa" className="flex-1 space-y-1 px-2">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors',
                isActive
                  ? 'bg-brand/30 text-ink'
                  : 'text-muted hover:bg-surface2 hover:text-ink',
              )
            }
          >
            <item.icon aria-hidden="true" className="h-4 w-4" />
            <span className="flex-1">{item.label}</span>
            {item.to === '/admin/viajes' && pendingCount > 0 && (
              <span
                className="grid h-5 min-w-5 place-items-center rounded-full bg-warning-bg px-1.5 text-[11px] font-bold text-warning"
                aria-label={`${pendingCount} solicitudes pendientes`}
              >
                {pendingCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-3 border-t border-ink/10 p-3">
        <div className="rounded-xl bg-surface2 p-3">
          <p className="text-sm font-semibold text-ink">Operador demo</p>
          <p className="text-xs text-muted">Sesión simulada sin autenticación</p>
        </div>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-muted transition-colors hover:bg-surface2 hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}

export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  return (
    <div className="min-h-dvh bg-surface2">
      <a href="#admin-main" className="skip-link">
        Saltar al contenido principal
      </a>

      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[264px_minmax(0,1fr)]">
        <aside className="hidden border-r border-ink/10 bg-white lg:sticky lg:top-0 lg:block lg:h-dvh">
          <SidebarContent />
        </aside>

        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-ink/10 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
            <div className="flex items-center gap-2">
              <BrandMark className="h-8 w-8" />
              <div>
                <p className="text-sm font-bold leading-tight text-ink">Panel administrativo</p>
                <p className="text-xs text-muted">Datos simulados</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="admin-mobile-menu"
              aria-label="Abrir menú administrativo"
              className="grid h-11 w-11 place-items-center rounded-xl border border-ink/15 text-ink"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
          </header>

          <main id="admin-main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
            <AdminRequestAlerts />
            <Outlet />
          </main>

          <footer className="border-t border-ink/10 bg-white px-4 py-4 text-xs text-muted sm:px-6">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
              <p>Prototipo académico no oficial. Indicadores calculados con datos simulados.</p>
              <p className="inline-flex items-center gap-1">
                <CarFront aria-hidden="true" className="h-3.5 w-3.5" />
                Universidad Continental · Semana 13
              </p>
            </div>
          </footer>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-[1100] lg:hidden">
          <div
            className="absolute inset-0 bg-ink/50"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="admin-mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menú administrativo"
            className="absolute inset-y-0 left-0 w-[min(86vw,320px)] bg-white shadow-card animate-slide-up"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
