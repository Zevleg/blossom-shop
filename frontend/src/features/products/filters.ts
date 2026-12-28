import { z } from 'zod'
import type { ProductFilters } from '../../api/types'

export const PAGE_SIZE = 8

export const SORT_OPTIONS = [
  { value: 'name,asc', label: 'Name (A–Z)' },
  { value: 'price,asc', label: 'Price: low to high' },
  { value: 'price,desc', label: 'Price: high to low' },
  { value: 'createdAt,desc', label: 'Newest' },
] as const

const priceField = z
  .string()
  .trim()
  .refine((value) => value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0), 'Must be 0 or more')

export const filterSchema = z
  .object({
    name: z.string().trim().max(100, 'At most 100 characters'),
    category: z.string(),
    minPrice: priceField,
    maxPrice: priceField,
    sort: z.string(),
  })
  .refine(
    ({ minPrice, maxPrice }) => minPrice === '' || maxPrice === '' || Number(minPrice) <= Number(maxPrice),
    { path: ['maxPrice'], message: 'Must not be lower than the minimum price' },
  )

export type FilterFormValues = z.infer<typeof filterSchema>

export const DEFAULT_SORT = SORT_OPTIONS[0].value

export function paramsToFormValues(params: URLSearchParams): FilterFormValues {
  return {
    name: params.get('name') ?? '',
    category: params.get('category') ?? '',
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    sort: params.get('sort') ?? DEFAULT_SORT,
  }
}

/** Only non-default values go in the URL, so shared links stay short. */
export function formValuesToParams(values: FilterFormValues): URLSearchParams {
  const params = new URLSearchParams()
  const entries: [string, string][] = [
    ['name', values.name.trim()],
    ['category', values.category],
    ['minPrice', values.minPrice.trim()],
    ['maxPrice', values.maxPrice.trim()],
  ]
  for (const [key, value] of entries) {
    if (value !== '') {
      params.set(key, value)
    }
  }
  if (values.sort !== DEFAULT_SORT) {
    params.set('sort', values.sort)
  }
  return params
}

export function paramsToFilters(params: URLSearchParams): ProductFilters {
  const number = (key: string) => {
    const raw = params.get(key)
    return raw !== null && raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : undefined
  }
  const requestedPage = Number(params.get('page') ?? '1')
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  return {
    name: params.get('name') || undefined,
    category: params.get('category') || undefined,
    minPrice: number('minPrice'),
    maxPrice: number('maxPrice'),
    sort: params.get('sort') || DEFAULT_SORT,
    page: page - 1,
    size: PAGE_SIZE,
  }
}
