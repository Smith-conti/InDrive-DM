import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

interface SpinnerProps {
  className?: string
  label?: string
}

export function Spinner({ className, label }: SpinnerProps) {
  return (
    <span className="inline-flex items-center gap-2" role="status">
      <Loader2 aria-hidden="true" className={cn('h-5 w-5 animate-spin', className)} />
      <span className={label ? 'text-sm font-medium text-ink' : 'sr-only'}>
        {label ?? 'Cargando'}
      </span>
    </span>
  )
}
