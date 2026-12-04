import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Accessibility,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  GraduationCap,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Smartphone,
  Star,
  type LucideIcon,
} from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandMark'
import { Badge } from '@/components/ui/Badge'

function PassengerPreview() {
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-[320px]">
      <div className="rounded-[30px] border-4 border-ink bg-white p-2.5 shadow-card">
        <div className="rounded-[22px] bg-surface2 p-3">
          <div className="relative h-36 overflow-hidden rounded-xl bg-[#E6ECEF]">
            <svg viewBox="0 0 200 110" className="h-full w-full">
              <path
                d="M14 88 C 48 24, 118 96, 186 22"
                stroke="#202124"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="5 5"
              />
              <circle cx="14" cy="88" r="7" fill="#A7E92F" stroke="#202124" strokeWidth="2.5" />
              <circle cx="186" cy="22" r="7" fill="#FFFFFF" stroke="#202124" strokeWidth="2.5" />
            </svg>
            <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-ink">
              Cusco, Perú
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Tu tarifa
              </p>
              <p className="text-2xl font-bold leading-tight text-ink">S/ 8.50</p>
            </div>
            <span className="rounded-full bg-brand px-2 py-1 text-[10px] font-bold text-ink">
              3 ofertas
            </span>
          </div>

          <div className="mt-2 space-y-1.5">
            {[
              { name: 'Luis Q.', rating: '4.8', price: 'S/ 8.90', color: '#0F766E' },
              { name: 'Rosa H.', rating: '4.9', price: 'S/ 8.50', color: '#B45309' },
            ].map((offer) => (
              <div
                key={offer.name}
                className="flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-2 py-1.5"
              >
                <span
                  className="grid h-6 w-6 place-items-center rounded-full text-[9px] font-bold text-white"
                  style={{ backgroundColor: offer.color }}
                >
                  {offer.name.slice(0, 1)}
                </span>
                <span className="flex-1 text-[10px] font-semibold text-ink">{offer.name}</span>
                <span className="text-[10px] text-muted">★ {offer.rating}</span>
                <span className="text-[10px] font-bold text-ink">{offer.price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function AdminPreview() {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-ink/10 bg-white p-3 shadow-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Resumen</p>
          <p className="text-sm font-bold text-ink">Panel administrativo</p>
        </div>
        <span className="rounded-full bg-brand/30 px-2 py-0.5 text-[9px] font-bold text-ink">
          Datos simulados
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        {[
          { label: 'Viajes', value: '42' },
          { label: 'Finalizados', value: '26' },
          { label: 'Ingresos', value: 'S/ 312' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg bg-surface2 p-2">
            <p className="text-[9px] text-muted">{stat.label}</p>
            <p className="text-xs font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-2.5 rounded-lg border border-ink/10 p-2">
        <p className="mb-1.5 text-[9px] font-semibold text-muted">Viajes por día</p>
        <div className="flex h-16 items-end gap-1">
          {[38, 55, 42, 70, 48, 82, 62].map((height, index) => (
            <span
              key={index}
              className="flex-1 rounded-t bg-brand-strong"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

interface ModuleCardProps {
  to: string
  eyebrow: string
  title: string
  description: string
  features: string[]
  preview: ReactNode
  icon: LucideIcon
}

function ModuleCard({
  to,
  eyebrow,
  title,
  description,
  features,
  preview,
  icon: Icon,
}: ModuleCardProps) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition-colors hover:border-ink/30 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{eyebrow}</p>
          <h3 className="mt-1 text-xl font-bold text-ink">{title}</h3>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/30 text-ink">
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      </div>

      <ul className="space-y-2">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-ink">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" />
            {feature}
          </li>
        ))}
      </ul>

      <div className="rounded-xl bg-surface2 p-3">{preview}</div>

      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
        Explorar módulo
        <ArrowRight
          aria-hidden="true"
          className="h-4 w-4 transition-transform group-hover:translate-x-1"
        />
      </span>
    </Link>
  )
}

export function HomePage() {
  return (
    <div className="min-h-dvh bg-surface2">
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="inDrive Demo HCI">
            <BrandMark />
            <span>
              <span className="block text-sm font-bold leading-tight text-ink">
                inDrive — Demo HCI
              </span>
              <span className="block text-xs text-muted">Universidad Continental</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/app"
              className="hidden min-h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-ink transition-colors hover:bg-brand-strong sm:flex"
            >
              Abrir demo
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              to="/admin"
              className="flex min-h-11 items-center gap-2 rounded-xl border border-ink/15 px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface2"
            >
              <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Panel admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-ink/10 bg-white">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Unidad 4 · Semana 13 · Análisis y Diseño de Software
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[44px]">
                Un demo funcional de inDrive, diseñado desde la experiencia de las personas.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
                Prototipo académico de alta fidelidad que aplica principios de interacción
                humano-computadora: negociación de tarifas, mapa de Cusco, estados de viaje y un
                panel administrativo con datos simulados. Sin autenticación real, pagos reales ni
                servicios de pago.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/app"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand px-5 text-base font-semibold text-ink transition-colors hover:bg-brand-strong"
                >
                  <Smartphone aria-hidden="true" className="h-4 w-4" />
                  Explorar módulo pasajero
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-ink/15 bg-white px-5 text-base font-semibold text-ink transition-colors hover:bg-surface2"
                >
                  <BarChart3 aria-hidden="true" className="h-4 w-4" />
                  Ver panel administrativo
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Badge tone="brand" icon={<Accessibility aria-hidden="true" className="h-3.5 w-3.5" />}>
                  WCAG 2.2 AA
                </Badge>
                <Badge tone="neutral" icon={<Star aria-hidden="true" className="h-3.5 w-3.5" />}>
                  10 heurísticas de Nielsen
                </Badge>
                <Badge tone="neutral" icon={<Database aria-hidden="true" className="h-3.5 w-3.5" />}>
                  LocalStorage
                </Badge>
                <Badge tone="neutral" icon={<MapPin aria-hidden="true" className="h-3.5 w-3.5" />}>
                  Mapas de Cusco
                </Badge>
              </div>
            </div>

            <div className="relative">
              <PassengerPreview />
              <div className="absolute -bottom-4 -left-2 hidden w-56 rotate-[-2deg] sm:block">
                <div className="rounded-xl border border-ink/10 bg-white p-2 shadow-card">
                  <AdminPreview />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              Dos módulos, un mismo sistema de diseño
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Ambos módulos comparten tokens de color, tipografía, componentes y los mismos datos
              simulados persistidos en el navegador.
            </p>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <ModuleCard
              to="/app"
              eyebrow="Módulo 1"
              title="Aplicación del pasajero"
              description="Flujo móvil para solicitar, negociar y completar un viaje en Cusco."
              icon={Smartphone}
              features={[
                'Mapa interactivo y ubicaciones predefinidas de Cusco',
                'Tarifa propuesta con ofertas dinámicas de conductores',
                'Estados de viaje, pago simulado e historial persistente',
              ]}
              preview={<PassengerPreview />}
            />
            <ModuleCard
              to="/admin"
              eyebrow="Módulo 2"
              title="Panel administrativo"
              description="Dashboard de operaciones con indicadores, tablas y gestión de incidencias."
              icon={LayoutDashboard}
              features={[
                'Indicadores y gráficos calculados con datos simulados',
                'Gestión de viajes, conductores e incidencias',
                'Búsqueda, filtros, paginación y detalles de viaje',
              ]}
              preview={<AdminPreview />}
            />
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-card sm:flex-row sm:items-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/30 text-ink">
              <ShieldCheck aria-hidden="true" className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink">
                Prototipo académico no oficial. Todos los viajes y pagos son simulados.
              </p>
              <p className="mt-1 text-sm text-muted">
                Este proyecto no está afiliado a inDrive. No solicita credenciales, no procesa pagos
                ni envía datos personales. Las teselas y el trazado de calles se solicitan a
                OpenStreetMap/OSRM; la persistencia se realiza en el navegador.
              </p>
            </div>
            <Link
              to="/app/ayuda"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-ink/15 px-4 text-sm font-semibold text-ink hover:bg-surface2"
            >
              Cómo funciona
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="inline-flex items-center gap-1.5">
            <GraduationCap aria-hidden="true" className="h-4 w-4" />
            Universidad Continental · Ingeniería · Análisis y Diseño de Software
          </p>
          <p>Demo HCI · Semana 13 · Datos simulados</p>
        </div>
      </footer>
    </div>
  )
}
