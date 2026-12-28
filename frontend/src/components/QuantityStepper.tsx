import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import { IconButton, Stack, Typography } from '@mui/material'

interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  label: string
  onChange: (value: number) => void
}

export function QuantityStepper({ value, min = 1, max, label, onChange }: QuantityStepperProps) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
      <IconButton
        size="small"
        aria-label={`Decrease quantity of ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography component="span" aria-label={`Quantity of ${label}`} sx={{ minWidth: 28, textAlign: 'center' }}>
        {value}
      </Typography>
      <IconButton
        size="small"
        aria-label={`Increase quantity of ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Stack>
  )
}
