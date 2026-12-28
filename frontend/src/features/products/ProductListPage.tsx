import { Box, Grid, Pagination, Typography } from '@mui/material'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { productsApi } from '../../api/products'
import type { Product } from '../../api/types'
import { Notice } from '../../components/Notice'
import { EmptyState, ErrorState, LoadingState } from '../../components/PageState'
import { useFetch } from '../../hooks/useFetch'
import { addItem } from '../../store/cartSlice'
import { useAppDispatch } from '../../store/hooks'
import { filterSchema, formValuesToParams, paramsToFilters, paramsToFormValues, type FilterFormValues } from './filters'
import { ProductCard } from './ProductCard'
import { ProductFiltersForm } from './ProductFiltersForm'

export function ProductListPage() {
  const dispatch = useAppDispatch()
  const [params, setParams] = useSearchParams()
  const [notice, setNotice] = useState<string | null>(null)

  const filters = useMemo(() => paramsToFilters(params), [params])
  const formValues = useMemo(() => paramsToFormValues(params), [params])
  const products = useFetch((signal) => productsApi.search(filters, signal), params.toString())
  const categories = useFetch((signal) => productsApi.categories(signal), 'categories')

  const apply = (values: FilterFormValues) => setParams(formValuesToParams(filterSchema.parse(values)))

  const changePage = (page: number) => {
    const next = new URLSearchParams(params)
    next.set('page', String(page))
    setParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAdd = (product: Product) => {
    dispatch(addItem({ product, quantity: 1 }))
    setNotice(`${product.name} added to cart`)
  }

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Products
      </Typography>

      <ProductFiltersForm
        key={categories.data?.length ?? 0}
        values={formValues}
        categories={categories.data ?? []}
        onApply={apply}
        onReset={() => setParams(new URLSearchParams())}
      />

      {products.loading && <LoadingState label="Loading products…" />}
      {products.error && <ErrorState message={products.error} onRetry={products.reload} />}

      {!products.loading && products.data && (
        <>
          {products.data.content.length === 0 ? (
            <EmptyState title="No products found" hint="Try changing or resetting the filters." />
          ) : (
            <>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                {products.data.totalElements} {products.data.totalElements === 1 ? 'product' : 'products'}
              </Typography>
              <Grid container spacing={3}>
                {products.data.content.map((product) => (
                  <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                    <ProductCard product={product} onAdd={handleAdd} />
                  </Grid>
                ))}
              </Grid>
              {products.data.totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination
                    count={products.data.totalPages}
                    page={products.data.page + 1}
                    onChange={(_, page) => changePage(page)}
                    color="primary"
                  />
                </Box>
              )}
            </>
          )}
        </>
      )}

      <Notice message={notice} onClose={() => setNotice(null)} />
    </>
  )
}
