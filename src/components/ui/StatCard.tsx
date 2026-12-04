import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'

interface StatCardProps {
  label: string
  value: string
  icon: LucideIcon
  hint?: string
  tone?: 'brand' | 'ink' | 'danger' | 'warning' | 'info' | 'success'
}

const TONES = {
  brand: 'bg-brand/25 text-ink',
  ink: 'bg-surface2 text-ink',
  danger: 'bg-danger/10 text-danger-strong',
  warning: 'bg-warning-bg text-warning',
  info: 'bg-info-bg text-info',
  success: 'bg-success-bg text-success',
}

export function StatCard({ label, value, icon: Icon, hint, tone = 'ink' }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
          <p className="mt-1.5 truncate text-2xl font-bold text-ink">{value}</p>
        </div>
        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', TONES[tone])}>
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      </div>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </div>
  )
}
