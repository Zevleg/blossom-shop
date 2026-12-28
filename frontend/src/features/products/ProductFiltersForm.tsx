import { zodResolver } from '@hookform/resolvers/zod'
import SearchIcon from '@mui/icons-material/Search'
import { Button, Paper, Stack, TextField } from '@mui/material'
import { useForm } from 'react-hook-form'
import { filterSchema, SORT_OPTIONS, type FilterFormValues } from './filters'

interface ProductFiltersFormProps {
  values: FilterFormValues
  categories: string[]
  onApply: (values: FilterFormValues) => void
  onReset: () => void
}

export function ProductFiltersForm({ values, categories, onApply, onReset }: ProductFiltersFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FilterFormValues>({ resolver: zodResolver(filterSchema), values })

  return (
    <Paper component="form" role="search" noValidate onSubmit={handleSubmit(onApply)} sx={{ p: 2, mb: 3 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'flex-start' } }}>
        <TextField
          label="Name"
          size="small"
          sx={{ flex: 2 }}
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          {...register('name')}
        />
        <TextField
          select
          label="Category"
          size="small"
          sx={{ flex: 1, minWidth: 150 }}
          slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
          {...register('category')}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </TextField>
        <TextField
          label="Min price"
          type="number"
          size="small"
          sx={{ flex: 1 }}
          slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
          error={Boolean(errors.minPrice)}
          helperText={errors.minPrice?.message}
          {...register('minPrice')}
        />
        <TextField
          label="Max price"
          type="number"
          size="small"
          sx={{ flex: 1 }}
          slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
          error={Boolean(errors.maxPrice)}
          helperText={errors.maxPrice?.message}
          {...register('maxPrice')}
        />
        <TextField
          select
          label="Sort by"
          size="small"
          sx={{ flex: 1.2, minWidth: 170 }}
          slotProps={{ select: { native: true } }}
          {...register('sort')}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </TextField>
        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" startIcon={<SearchIcon />}>
            Search
          </Button>
          <Button type="button" onClick={onReset}>
            Reset
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
