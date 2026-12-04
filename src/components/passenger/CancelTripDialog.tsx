import { useEffect, useState } from 'react'
import { CANCEL_REASONS } from '@/data/reasons'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Field, SelectField } from '@/components/ui/Field'

interface CancelTripDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
  title?: string
  description?: string
  confirmLabel?: string
}

export function CancelTripDialog({
  open,
  onClose,
  onConfirm,
  title = '¿Cancelar el viaje?',
  description = 'Esta acción no se puede deshacer. Se guardará el viaje como cancelado en el historial.',
  confirmLabel = 'Sí, cancelar',
}: CancelTripDialogProps) {
  const [reason, setReason] = useState(CANCEL_REASONS[0])

  useEffect(() => {
    if (open) setReason(CANCEL_REASONS[0])
  }, [open])

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={() => onConfirm(reason)}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
    >
      <Field id="cancel-reason" label="Motivo de cancelación" required>
        <SelectField
          id="cancel-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        >
          {CANCEL_REASONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </SelectField>
      </Field>
      <p className="mt-3 rounded-xl bg-warning-bg px-3 py-2 text-xs font-medium text-warning">
        El viaje quedará registrado como cancelado y visible en el panel administrativo.
      </p>
    </ConfirmDialog>
  )
}
