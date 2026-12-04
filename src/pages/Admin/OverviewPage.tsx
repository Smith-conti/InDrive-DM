import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  DollarSign,
  Route,
  Users,
  XCircle,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '@/context/AppContext'
import { Card, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { TripStatusBadge } from '@/components/ui/StatusBadges'
import { formatDateTime, formatPEN } from '@/utils/format'
import {
  computeMetrics,
  paymentDistribution,
  sortTripsNewestFirst,
  statusDistribution,
  tripsByDay,
} from '@/utils/trips'

const TOOLTIP_STYLE = {
  borderRadius: 12,
  borderColor: '#E5E7EB',
  fontSize: 12,
  color: '#202124',
}

function ChartLegend({
  items,
}: {
  items: Array<{ label: string; value: number; color: string }>
}) {
  return (
    <ul className="mt-2 grid gap-1.5 text-xs sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2 text-muted">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="flex-1">{item.label}</span>
          <span className="font-semibold text-ink">{item.value}</span>
        </li>
      ))}
    </ul>
  )
}

export function OverviewPage() {
  const { trips, drivers, incidents } = useApp()

  const metrics = useMemo(() => computeMetrics(trips, drivers), [trips, drivers])
  const statusData = useMemo(() => statusDistribution(trips), [trips])
  const paymentData = useMemo(() => paymentDistribution(trips), [trips])
  const byDay = useMemo(() => tripsByDay(trips, 7), [trips])
  const recent = useMemo(() => sortTripsNewestFirst(trips).slice(0, 5), [trips])
  const openIncidents = incidents.filter((incident) => incident.status !== 'resuelto').length

  const statusSummary = statusData
    .map((item) => `${item.label}: ${item.value}`)
    .join(', ')
  const paymentSummary = paymentData
    .map((item) => `${item.label}: ${item.value}`)
    .join(', ')
  const daySummary = byDay
    .map((item) => `${item.label}: ${item.viajes} viajes`)
    .join(', ')

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Panel administrativo"
        title="Resumen de operaciones"
        description="Indicadores calculados en vivo a partir de los datos simulados guardados en este navegador."
        actions={
          <>
            <Badge tone="brand" icon={<BarChart3 aria-hidden="true" className="h-3.5 w-3.5" />}>
              Datos simulados
            </Badge>
            <Link
              to="/admin/viajes"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-sm font-semibold text-ink hover:bg-surface2"
            >
              Ver viajes
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {openIncidents > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-warning/20 bg-warning-bg px-4 py-3">
          <AlertTriangle aria-hidden="true" className="h-4 w-4 text-warning" />
          <p className="flex-1 text-sm font-medium text-warning">
            Hay {openIncidents} {openIncidents === 1 ? 'incidencia abierta' : 'incidencias abiertas'}{' '}
            que requieren seguimiento.
          </p>
          <Link
            to="/admin/incidencias"
            className="text-sm font-semibold text-warning underline underline-offset-2"
          >
            Revisar incidencias
          </Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total de viajes"
          value={String(metrics.total)}
          icon={Route}
          hint="Registros del demo"
          tone="brand"
        />
        <StatCard
          label="Pendientes"
          value={String(metrics.pendientes)}
          icon={Clock3}
          hint="Sin conductor asignado"
          tone="warning"
        />
        <StatCard
          label="Confirmados"
          value={String(metrics.confirmados)}
          icon={CheckCircle2}
          hint="Conductor asignado"
          tone="info"
        />
        <StatCard
          label="Finalizados"
          value={String(metrics.finalizados)}
          icon={CheckCircle2}
          hint="Viajes completados"
          tone="success"
        />
        <StatCard
          label="Cancelados"
          value={String(metrics.cancelados)}
          icon={XCircle}
          hint="Incluye cancelaciones del pasajero"
          tone="danger"
        />
        <StatCard
          label="Conductores disponibles"
          value={`${metrics.conductoresDisponibles} / ${drivers.length}`}
          icon={Users}
          hint="Estado simulado de disponibilidad"
          tone="ink"
        />
        <StatCard
          label="Ingresos finalizados"
          value={formatPEN(metrics.ingresos)}
          icon={DollarSign}
          hint={`Ticket promedio ${formatPEN(metrics.ticketPromedio)}`}
          tone="success"
        />
        <StatCard
          label="Incidencias abiertas"
          value={String(openIncidents)}
          icon={AlertTriangle}
          hint="Pendientes o en revisión"
          tone="warning"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Cantidad de viajes por día"
            description="Últimos 7 días según la zona horaria de Lima."
            action={<Badge tone="neutral">Simulado</Badge>}
          />
          <div className="px-3 py-4 sm:px-5">
            <div
              className="h-60"
              role="img"
              aria-label={`Viajes por día. ${daySummary}`}
            >
              <div aria-hidden="true" className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byDay} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#5B616E' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#5B616E' }} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      dataKey="viajes"
                      name="Viajes"
                      fill="#4D7C0F"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Distribución por estado"
            description="Todos los viajes registrados."
          />
          <div className="px-4 py-4">
            <div
              className="relative h-52"
              role="img"
              aria-label={`Distribución de viajes por estado. ${statusSummary}`}
            >
              <div aria-hidden="true" className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="label"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {statusData.map((item) => (
                        <Cell key={item.key} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-ink">{metrics.total}</span>
                <span className="text-xs text-muted">viajes</span>
              </div>
            </div>
            <ChartLegend items={statusData} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Métodos de pago"
            description="Efectivo frente a pago en línea simulado."
          />
          <div className="px-4 py-4">
            <div
              className="relative h-52"
              role="img"
              aria-label={`Distribución de métodos de pago. ${paymentSummary}`}
            >
              <div aria-hidden="true" className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentData}
                      dataKey="value"
                      nameKey="label"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {paymentData.map((item) => (
                        <Cell key={item.key} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-ink">{metrics.total}</span>
                <span className="text-xs text-muted">pagos</span>
              </div>
            </div>
            <ChartLegend items={paymentData} />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Viajes recientes"
          description="Últimos registros creados desde el módulo del pasajero o los datos iniciales."
          action={
            <Link
              to="/admin/viajes"
              className="text-sm font-semibold text-ink underline underline-offset-2"
            >
              Ver todos
            </Link>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-2.5 font-semibold">Código</th>
                <th className="px-4 py-2.5 font-semibold">Pasajero</th>
                <th className="px-4 py-2.5 font-semibold">Ruta</th>
                <th className="px-4 py-2.5 font-semibold">Tarifa</th>
                <th className="px-4 py-2.5 font-semibold">Estado</th>
                <th className="px-4 py-2.5 font-semibold">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((trip) => (
                <tr key={trip.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-4 py-3 font-semibold text-ink">{trip.code}</td>
                  <td className="px-4 py-3 text-muted">{trip.passengerName}</td>
                  <td className="px-4 py-3 text-muted">
                    {trip.originName} → {trip.destinationName}
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">{formatPEN(trip.fare)}</td>
                  <td className="px-4 py-3">
                    <TripStatusBadge status={trip.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {formatDateTime(trip.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="text-xs text-muted">
        Los indicadores se recalculan con cada viaje, cancelación o cambio de disponibilidad. No
        provienen de un servidor ni representan operaciones reales.
      </p>
    </div>
  )
}
