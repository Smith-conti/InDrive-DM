import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Accessibility,
  ArrowRight,
  Database,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { STORAGE_KEYS, STORAGE_VERSION } from '@/services/storage'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader'
import { cn } from '@/utils/cn'

export function SettingsPage() {
  const { trips, drivers, incidents, resetDemo, settings, setReduceMotion } = useApp()
  const [resetOpen, setResetOpen] = useState(false)

  const approximateKb = Math.max(
    1,
    Math.round(JSON.stringify({ trips, drivers, incidents }).length / 1024),
  )

  const storageRows = [
    { label: 'Viajes', key: STORAGE_KEYS.trips, count: trips.length },
    { label: 'Conductores', key: STORAGE_KEYS.drivers, count: drivers.length },
    { label: 'Incidencias', key: STORAGE_KEYS.incidents, count: incidents.length },
  ]

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Configuración"
        title="Ajustes del demo"
        description="Preferencias de accesibilidad, estado del almacenamiento local y restablecimiento de los datos simulados."
        actions={
          <Badge tone="brand" icon={<ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />}>
            Sin autenticación real
          </Badge>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Datos del demo"
            description="Resumen de la información simulada guardada en este navegador."
          />
          <div className="space-y-4 px-4 py-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Viajes', value: trips.length },
                { label: 'Conductores', value: drivers.length },
                { label: 'Incidencias', value: incidents.length },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-surface2 p-3 text-center">
                  <p className="text-xl font-bold text-ink">{item.value}</p>
                  <p className="text-xs text-muted">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 px-3 py-2 text-sm">
              <span className="text-muted">Versión del demo</span>
              <span className="font-semibold text-ink">1.0.0</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 px-3 py-2 text-sm">
              <span className="text-muted">Versión del almacenamiento</span>
              <span className="font-semibold text-ink">v{STORAGE_VERSION}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 px-3 py-2 text-sm">
              <span className="text-muted">Tamaño aproximado</span>
              <span className="font-semibold text-ink">{approximateKb} KB</span>
            </div>

            <div className="rounded-xl border border-danger/20 bg-danger/5 p-3">
              <p className="text-sm font-semibold text-danger-strong">Restablecer datos</p>
              <p className="mt-1 text-xs text-muted">
                Vuelve a generar los viajes, conductores e incidencias iniciales. Se borrarán el
                historial local y el flujo activo.
              </p>
              <Button
                variant="danger"
                size="sm"
                className="mt-3"
                onClick={() => setResetOpen(true)}
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                Restablecer datos del demo
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Accesibilidad"
              description="Preferencias aplicadas a todo el prototipo."
            />
            <div className="space-y-4 px-4 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Accessibility aria-hidden="true" className="h-4 w-4" />
                    Reducir movimiento
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Desactiva animaciones de carga, transiciones y desplazamientos suaves. También
                    se respeta la preferencia del sistema operativo.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.reduceMotion}
                  aria-label="Reducir movimiento"
                  onClick={() => setReduceMotion(!settings.reduceMotion)}
                  className={cn(
                    'relative mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors',
                    settings.reduceMotion ? 'bg-brand-strong' : 'bg-ink/20',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
                      settings.reduceMotion ? 'translate-x-6' : 'translate-x-1',
                    )}
                  />
                </button>
              </div>

              <div className="rounded-xl bg-surface2 p-3 text-xs text-muted">
                El interruptor agrega <code>data-reduce-motion</code> al documento. Los estilos
                globales reducen animaciones y transiciones. No sustituye una auditoría de
                accesibilidad.
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Almacenamiento local"
              description="Claves utilizadas por el prototipo en LocalStorage."
            />
            <div className="space-y-2 px-4 py-4">
              {storageRows.map((row) => (
                <div
                  key={row.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{row.label}</p>
                    <code className="text-[11px] text-muted">{row.key}</code>
                  </div>
                  <Badge tone="neutral">{row.count} registros</Badge>
                </div>
              ))}
              <p className="text-xs text-muted">
                El flujo activo se guarda en SessionStorage y se elimina al finalizar o cancelar.
                Nada se envía a un servidor.
              </p>
            </div>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Información del proyecto"
            description="Contexto académico y enlaces útiles del prototipo."
          />
          <div className="grid gap-4 px-4 py-4 md:grid-cols-2">
            <div className="space-y-2 text-sm text-muted">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <GraduationCap aria-hidden="true" className="h-4 w-4" />
                Universidad Continental
              </p>
              <p>
                Análisis y Diseño de Software · Unidad 4, Semana 13. Demo funcional inspirado en
                inDrive para demostrar principios de interacción humano-computadora.
              </p>
              <p className="rounded-xl bg-surface2 px-3 py-2 text-xs">
                Prototipo académico no oficial. Todos los viajes y pagos son simulados. No existe
                afiliación con inDrive.
              </p>
            </div>
            <div className="space-y-2">
              <Link
                to="/app/ayuda"
                className="flex min-h-11 items-center gap-2 rounded-xl border border-ink/10 px-3 text-sm font-semibold text-ink hover:bg-surface2"
              >
                <Smartphone aria-hidden="true" className="h-4 w-4 text-brand-strong" />
                Abrir ayuda del pasajero
                <ArrowRight aria-hidden="true" className="ml-auto h-4 w-4 text-muted" />
              </Link>
              <Link
                to="/"
                className="flex min-h-11 items-center gap-2 rounded-xl border border-ink/10 px-3 text-sm font-semibold text-ink hover:bg-surface2"
              >
                <ArrowRight aria-hidden="true" className="h-4 w-4 text-brand-strong" />
                Volver a la pantalla inicial
              </Link>
              <div className="flex flex-wrap gap-2 pt-1">
                <Badge tone="neutral" icon={<Database aria-hidden="true" className="h-3.5 w-3.5" />}>
                  React + TypeScript
                </Badge>
                <Badge tone="neutral">Vite</Badge>
                <Badge tone="neutral">Tailwind CSS</Badge>
                <Badge tone="neutral">Leaflet</Badge>
                <Badge tone="neutral">Recharts</Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemo()
          setResetOpen(false)
        }}
        title="¿Restablecer los datos del demo?"
        description="Se eliminarán el historial de viajes, las incidencias y los cambios de disponibilidad. La página volverá a los datos iniciales simulados."
        confirmLabel="Sí, restablecer"
      >
        <div className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger-strong">
          <Trash2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Esta acción no se puede deshacer. Si tienes un viaje en curso, también se perderá el
            flujo activo.
          </p>
        </div>
      </ConfirmDialog>
    </div>
  )
}
