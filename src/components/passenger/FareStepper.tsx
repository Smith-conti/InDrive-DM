import { useEffect, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { inputClass } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { adjustFare, clampFare } from '@/utils/fare'
import { cn } from '@/utils/cn'

interface FareStepperProps {
  id: string
  value: number
  onChange: (cents: number) => void
  disabled?: boolean
  describedBy?: string
  invalid?: boolean
  compact?: boolean
}

export function FareStepper({
  id,
  value,
  onChange,
  disabled,
  describedBy,
  invalid,
  compact,
}: FareStepperProps) {
  const [text, setText] = useState((value / 100).toFixed(2))

  useEffect(() => {
    setText((value / 100).toFixed(2))
  }, [value])

  const commit = () => {
    const parsed = Number.parseFloat(text.replace(',', '.').trim())
    if (!Number.isFinite(parsed)) {
      setText((value / 100).toFixed(2))
      return
    }
    const cents = clampFare(Math.round(parsed * 100))
    onChange(cents)
    setText((cents / 100).toFixed(2))
  }

  return (
    <div className="flex items-stretch gap-2">
      <Button
        variant="outline"
        aria-label="Disminuir tarifa en S/ 0.50"
        disabled={disabled}
        onClick={() => onChange(adjustFare(value, -1))}
        className={cn('shrink-0 px-0', compact ? 'w-10' : 'w-12')}
      >
        <Minus aria-hidden="true" className="h-4 w-4" />
      </Button>

      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
          S/
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={text}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit()
            }
          }}
          className={cn(
            inputClass,
            'pl-9 text-center font-bold',
            compact ? 'text-base' : 'text-lg',
            invalid && 'border-danger focus:border-danger',
          )}
        />
      </div>

      <Button
        variant="outline"
        aria-label="Aumentar tarifa en S/ 0.50"
        disabled={disabled}
        onClick={() => onChange(adjustFare(value, 1))}
        className={cn('shrink-0 px-0', compact ? 'w-10' : 'w-12')}
      >
        <Plus aria-hidden="true" className="h-4 w-4" />
      </Button>
    </div>
  )
}
