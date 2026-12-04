import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'

interface StarsProps {
  rating: number
  className?: string
  showValue?: boolean
}

export function Stars({ rating, className, showValue = true }: StarsProps) {
  const rounded = Math.round(rating)

  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((value) => (
          <Star
            key={value}
            className={cn(
              'h-3.5 w-3.5',
              value <= rounded ? 'fill-brand-strong text-brand-strong' : 'text-ink/25',
            )}
          />
        ))}
      </span>
      <span className="text-xs font-semibold text-ink">
        {rating.toFixed(1)}
        <span className="sr-only"> de 5 estrellas</span>
      </span>
      {showValue && <span className="sr-only">Calificación {rating.toFixed(1)} de 5</span>}
    </span>
  )
}

interface StarRatingProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export function StarRating({ value, onChange, disabled }: StarRatingProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Calificación del viaje"
      className="inline-flex items-center gap-1"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} ${star === 1 ? 'estrella' : 'estrellas'}`}
          disabled={disabled}
          onClick={() => onChange(star)}
          className="rounded-lg p-1.5 transition-transform hover:scale-110 disabled:cursor-not-allowed"
        >
          <Star
            aria-hidden="true"
            className={cn(
              'h-8 w-8',
              star <= value ? 'fill-brand-strong text-brand-strong' : 'text-ink/25',
            )}
          />
        </button>
      ))}
    </div>
  )
}
