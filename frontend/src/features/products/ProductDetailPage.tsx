import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Box, Button, Chip, Divider, Grid, Paper, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { productsApi } from '../../api/products'
import type { Product } from '../../api/types'
import { Notice } from '../../components/Notice'
import { ErrorState, LoadingState } from '../../components/PageState'
import { ProductImage } from '../../components/ProductImage'
import { QuantityStepper } from '../../components/QuantityStepper'
import { useFetch } from '../../hooks/useFetch'
import { addItem, MAX_QUANTITY_PER_ITEM } from '../../store/cartSlice'
import { useAppDispatch } from '../../store/hooks'
import { formatMoney } from '../../utils/format'

export function ProductDetailPage() {
  const { id } = useParams()
  const productId = Number(id)
  const validId = Number.isInteger(productId) && productId > 0
  const product = useFetch(
    (signal) => (validId ? productsApi.get(productId, signal) : Promise.reject(new Error('Product not found'))),
    String(id),
  )

  return (
    <>
      <Button component={RouterLink} to="/" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        Back to products
      </Button>
      {product.loading && <LoadingState label="Loading product…" />}
      {product.error && <ErrorState message={product.error} onRetry={validId ? product.reload : undefined} />}
      {!product.loading && product.data && <ProductDetail product={product.data} />}
    </>
  )
}

function ProductDetail({ product }: { product: Product }) {
  const dispatch = useAppDispatch()
  const [quantity, setQuantity] = useState(1)
  const [notice, setNotice] = useState<string | null>(null)
  const soldOut = product.stock === 0
  const maxQuantity = Math.min(product.stock ?? MAX_QUANTITY_PER_ITEM, MAX_QUANTITY_PER_ITEM)

  const handleAdd = () => {
    dispatch(addItem({ product, quantity }))
    setNotice(`${quantity} × ${product.name} added to cart`)
  }

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Grid container>
        <Grid size={{ xs: 12, md: 6 }}>
          <ProductImage src={product.imageUrl} alt={product.name} height={360} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2} sx={{ p: { xs: 2, md: 4 } }}>
            <Stack direction="row" spacing={1}>
              <Chip size="small" label={product.category} />
              <Chip size="small" color={product.type === 'DIGITAL' ? 'info' : 'default'} label={product.type === 'DIGITAL' ? 'Digital' : 'Physical'} />
            </Stack>
            <Typography variant="h4" component="h1">
              {product.name}
            </Typography>
            <Typography variant="h5" color="primary">
              {formatMoney(product.price)}
            </Typography>
            {product.description && <Typography color="text.secondary">{product.description}</Typography>}

            <Divider />

            <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 1, columnGap: 3 }}>
              {product.type === 'PHYSICAL' ? (
                <>
                  <Typography component="dt" color="text.secondary">
                    Availability
                  </Typography>
                  <Typography component="dd" sx={{ m: 0 }}>
                    {soldOut ? 'Sold out' : `${product.stock} in stock`}
                  </Typography>
                  {product.weightKg !== null && (
                    <>
                      <Typography component="dt" color="text.secondary">
                        Weight
                      </Typography>
                      <Typography component="dd" sx={{ m: 0 }}>
                        {product.weightKg} kg
                      </Typography>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Typography component="dt" color="text.secondary">
                    Delivery
                  </Typography>
                  <Typography component="dd" sx={{ m: 0 }}>
                    Instant download after purchase
                  </Typography>
                </>
              )}
            </Box>

            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <QuantityStepper
                label={product.name}
                value={quantity}
                max={Math.max(maxQuantity, 1)}
                onChange={setQuantity}
              />
              <Button
                variant="contained"
                size="large"
                startIcon={<AddShoppingCartIcon />}
                disabled={soldOut}
                onClick={handleAdd}
              >
                Add to cart
              </Button>
            </Stack>
          </Stack>
        </Grid>
      </Grid>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Paper>
  )
}
