import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'danger' | 'warning' | 'info'

const TONES: Record<BadgeTone, string> = {
  neutral: 'border-ink/15 bg-surface2 text-ink',
  brand: 'border-brand-strong/40 bg-brand/25 text-ink',
  success: 'border-success/20 bg-success-bg text-success',
  danger: 'border-danger/20 bg-danger/10 text-danger-strong',
  warning: 'border-warning/20 bg-warning-bg text-warning',
  info: 'border-info/20 bg-info-bg text-info',
}

interface BadgeProps {
  tone?: BadgeTone
  children: ReactNode
  className?: string
  icon?: ReactNode
}

export function Badge({ tone = 'neutral', children, className, icon }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}
