import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Database,
  GraduationCap,
  Keyboard,
  MessageSquare,
  MousePointerClick,
  ShieldCheck,
  Smartphone,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { PageHeader } from '@/components/ui/PageHeader'

const HEURISTICS = [
  {
    name: 'Visibilidad del estado del sistema',
    where: 'Indicador de búsqueda, estados del viaje, toasts y badges de estado en el panel.',
  },
  {
    name: 'Correspondencia con el mundo real',
    where: 'Soles peruanos, ubicaciones de Cusco, vocabulario de viajes y métodos de pago.',
  },
  {
    name: 'Control y libertad del usuario',
    where: 'Cancelación con confirmación, rechazo de ofertas, ajuste de tarifa y navegación atrás.',
  },
  {
    name: 'Consistencia y estándares',
    where: 'Tokens de color, componentes reutilizables, mismos estados en ambos módulos.',
  },
  {
    name: 'Prevención de errores',
    where: 'Validaciones de origen, destino y tarifa; confirmaciones antes de cancelar o reiniciar.',
  },
  {
    name: 'Reconocimiento antes que recuerdo',
    where: 'Destinos frecuentes, ofertas visibles, filtros y detalles de viaje.',
  },
  {
    name: 'Flexibilidad y eficiencia',
    where: 'Atajos a historial y panel, filtros, paginación, ajuste rápido de tarifa.',
  },
  {
    name: 'Diseño estético y minimalista',
    where: 'Jerarquía tipográfica, tarjetas limpias, un solo objetivo por pantalla.',
  },
  {
    name: 'Recuperación de errores',
    where: 'Mensajes contextualizados, tarifa mínima, opción de reintentar el mapa.',
  },
  {
    name: 'Ayuda y documentación',
    where: 'Esta sección de ayuda, explicaciones en formularios y notas del prototipo.',
  },
]

function HelpSection({
  title,
  icon: Icon,
  children,
  open = false,
}: {
  title: string
  icon: LucideIcon
  children: ReactNode
  open?: boolean
}) {
  return (
    <details
      open={open}
      className="group rounded-xl border border-ink/10 bg-white [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 text-sm font-semibold text-ink">
        <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-strong" />
        <span className="flex-1">{title}</span>
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="border-t border-ink/10 px-4 py-3 text-sm leading-relaxed text-muted">
        {children}
      </div>
    </details>
  )
}

export function HelpPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Ayuda y documentación"
        title="Cómo funciona este demo"
        description="Guía rápida del flujo del pasajero, la negociación simulada y los criterios HCI aplicados. No requiere conexión ni credenciales."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="space-y-3">
          <HelpSection title="1. Solicitar un viaje" icon={Workflow} open>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Elige un origen y un destino entre las ubicaciones predefinidas de Cusco.</li>
              <li>
                Ajusta la tarifa propuesta con los botones o escribiendo el monto. La sugerencia se
                calcula con S/ 3.00 de base y S/ 2.20 por kilómetro aproximado.
              </li>
              <li>Selecciona efectivo o pago en línea simulado. No se procesa ningún cobro.</li>
              <li>Pulsa «Solicitar viaje». La solicitud se guarda como pendiente en el panel.</li>
            </ol>
          </HelpSection>

          <HelpSection title="2. Negociación de la tarifa" icon={MessageSquare}>
            <p>
              Las ofertas no son aleatorias: cada conductor tiene un factor de negociación y un
              umbral. Si la tarifa propuesta está muy por debajo de la sugerida, los conductores con
              expectativas altas no responden. Al subir la tarifa aparecen nuevas propuestas.
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Puedes aceptar o rechazar cada oferta visible.</li>
              <li>«Esperar nuevas ofertas» solicita más conductores disponibles.</li>
              <li>«Ajustar tarifa» reinicia la búsqueda con el nuevo monto.</li>
              <li>La solicitud se puede cancelar en cualquier momento con un motivo.</li>
            </ul>
          </HelpSection>

          <HelpSection title="3. Estados del viaje" icon={Smartphone}>
            <p>
              Después de aceptar una oferta, el viaje pasa por cuatro estados simulados:
              conductor en camino, conductor en el punto de recogida, viaje en curso y viaje
              finalizado. Cada avance se controla con el botón principal de la pantalla del viaje.
            </p>
            <p className="mt-2">
              Al finalizar se muestra el resumen, el pago simulado y una valoración de una a cinco
              estrellas. La calificación queda asociada al viaje en el historial.
            </p>
          </HelpSection>

          <HelpSection title="4. Datos y persistencia" icon={Database}>
            <p>
              Los viajes, conductores e incidencias se guardan en LocalStorage. El flujo activo se
              conserva en SessionStorage, por lo que recargar la página no pierde la negociación en
              curso. Si abres el demo en otra pestaña, los cambios de datos se sincronizan.
            </p>
            <p className="mt-2">
              Puedes restablecer los datos simulados desde{' '}
              <Link to="/admin/configuracion" className="font-semibold text-ink underline">
                Configuración
              </Link>
              . Esa acción vuelve a generar los datos iniciales y borra el historial local.
            </p>
          </HelpSection>

          <HelpSection title="5. Accesibilidad y teclado" icon={Accessibility}>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Navegación completa con Tab, Enter y Espacio; Esc cierra los diálogos.</li>
              <li>Foco visible con contraste alto en todos los controles.</li>
              <li>Etiquetas visibles, mensajes de error asociados y atributos ARIA en diálogos.</li>
              <li>Objetivos táctiles de al menos 44 × 44 px en acciones principales.</li>
              <li>Estados comunicados con texto e iconos, no solo con color.</li>
              <li>
                Se respeta <code>prefers-reduced-motion</code> y existe un interruptor manual en
                Configuración.
              </li>
            </ul>
            <p className="mt-2 text-xs">
              Este prototipo aplica criterios inspirados en WCAG 2.2 AA, pero no cuenta con una
              auditoría formal de accesibilidad.
            </p>
          </HelpSection>

          <HelpSection title="6. Correspondencia con las diez heurísticas de Nielsen" icon={BookOpen}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-muted">
                    <th className="py-2 pr-3 font-semibold">Heurística</th>
                    <th className="py-2 font-semibold">Dónde se aplica</th>
                  </tr>
                </thead>
                <tbody>
                  {HEURISTICS.map((item) => (
                    <tr key={item.name} className="border-b border-ink/5 last:border-0">
                      <td className="py-2 pr-3 align-top font-medium text-ink">{item.name}</td>
                      <td className="py-2 align-top">{item.where}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </HelpSection>

          <HelpSection title="7. Modalidades de interacción" icon={MousePointerClick}>
            <div className="flex flex-wrap gap-2">
              {[
                'Interacción gráfica',
                'Interacción táctil',
                'Teclado y ratón',
                'Formularios',
                'Menús',
                'Mapa interactivo',
                'Retroalimentación visual',
                'Notificaciones',
                'Voz del dispositivo (lectores)',
              ].map((item) => (
                <Badge key={item} tone="neutral">
                  {item}
                </Badge>
              ))}
            </div>
          </HelpSection>

          <HelpSection title="8. Limitaciones del prototipo" icon={ShieldCheck}>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>No existe autenticación real ni roles; el panel es abierto para la demo.</li>
              <li>No hay backend ni base de datos: todo vive en el navegador.</li>
              <li>Los pagos son simulados y no se conectan con pasarelas reales.</li>
              <li>
                El mapa usa OpenStreetMap y el trazado de calles de OSRM; requiere conexión y hay
                un estado alternativo con línea aproximada.
              </li>
              <li>Los conductores, viajes e incidencias son ficticios.</li>
              <li>No se afirma una certificación WCAG sin auditoría completa.</li>
            </ul>
          </HelpSection>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20">
          <Card>
            <CardHeader title="Accesos rápidos" />
            <div className="space-y-2 px-4 py-4">
              {[
                { to: '/app', label: 'Solicitar un viaje', icon: Smartphone },
                { to: '/app/historial', label: 'Ver mi historial', icon: Workflow },
                { to: '/admin', label: 'Abrir panel administrativo', icon: Database },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-ink/10 px-3 text-sm font-semibold text-ink hover:bg-surface2"
                >
                  <item.icon aria-hidden="true" className="h-4 w-4 text-brand-strong" />
                  <span className="flex-1">{item.label}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 text-muted" />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <GraduationCap aria-hidden="true" className="h-4 w-4" />
              Proyecto académico
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Universidad Continental · Análisis y Diseño de Software · Unidad 4, Semana 13.
              Prototipo no oficial de inDrive, sin afiliación con la empresa.
            </p>
          </Card>

          <Card className="p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Keyboard aria-hidden="true" className="h-4 w-4" />
              Atajos de teclado
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-muted">
              <li>
                <kbd className="rounded border border-ink/20 bg-surface2 px-1">Tab</kbd> navega
                entre controles.
              </li>
              <li>
                <kbd className="rounded border border-ink/20 bg-surface2 px-1">Esc</kbd> cierra
                diálogos.
              </li>
              <li>
                <kbd className="rounded border border-ink/20 bg-surface2 px-1">Enter</kbd> confirma
                el monto de la tarifa.
              </li>
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  )
}
