import { Link } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandMark'

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface2 px-4 text-center">
      <BrandMark className="h-12 w-12" />
      <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-muted">Error 404</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">Esta pantalla no existe en el demo</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        La ruta solicitada no forma parte del prototipo. Puedes volver al inicio o abrir el módulo
        del pasajero.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-ink hover:bg-brand-strong"
        >
          <Home aria-hidden="true" className="h-4 w-4" />
          Volver al inicio
        </Link>
        <Link
          to="/app"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-sm font-semibold text-ink hover:bg-surface2"
        >
          <Compass aria-hidden="true" className="h-4 w-4" />
          Ir al pasajero
        </Link>
      </div>
    </div>
  )
}
