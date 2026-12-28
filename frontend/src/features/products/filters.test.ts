import { describe, expect, it } from 'vitest'
import { filterSchema, formValuesToParams, paramsToFilters, paramsToFormValues } from './filters'

describe('product filters', () => {
  it('maps URL params to API filters with a zero-based page', () => {
    const filters = paramsToFilters(
      new URLSearchParams('name=shoe&category=Sports&minPrice=10&maxPrice=50.5&sort=price,asc&page=3'),
    )

    expect(filters).toEqual({
      name: 'shoe',
      category: 'Sports',
      minPrice: 10,
      maxPrice: 50.5,
      sort: 'price,asc',
      page: 2,
      size: 8,
    })
  })

  it('falls back to defaults for missing or invalid params', () => {
    const filters = paramsToFilters(new URLSearchParams('minPrice=abc&page=-4'))

    expect(filters).toMatchObject({ minPrice: undefined, name: undefined, sort: 'name,asc', page: 0 })
  })

  it('round-trips form values and only keeps non-default values in the URL', () => {
    const values = { name: ' shoe ', category: '', minPrice: '5', maxPrice: '', sort: 'name,asc' }

    expect(formValuesToParams(values).toString()).toBe('name=shoe&minPrice=5')
    expect(paramsToFormValues(new URLSearchParams('name=shoe&sort=price,desc'))).toEqual({
      name: 'shoe',
      category: '',
      minPrice: '',
      maxPrice: '',
      sort: 'price,desc',
    })
  })

  it('validates the price range', () => {
    const base = { name: '', category: '', sort: 'name,asc' }

    expect(filterSchema.safeParse({ ...base, minPrice: '10', maxPrice: '20' }).success).toBe(true)
    expect(filterSchema.safeParse({ ...base, minPrice: '', maxPrice: '20' }).success).toBe(true)
    expect(filterSchema.safeParse({ ...base, minPrice: '30', maxPrice: '20' }).error?.issues[0].path).toEqual([
      'maxPrice',
    ])
    expect(filterSchema.safeParse({ ...base, minPrice: '-1', maxPrice: '' }).success).toBe(false)
    expect(filterSchema.safeParse({ ...base, minPrice: 'abc', maxPrice: '' }).success).toBe(false)
  })
})
