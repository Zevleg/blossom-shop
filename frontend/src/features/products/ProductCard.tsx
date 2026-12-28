import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart'
import { Button, Card, CardActionArea, CardActions, CardContent, Chip, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import type { Product } from '../../api/types'
import { ProductImage } from '../../components/ProductImage'
import { formatMoney } from '../../utils/format'

interface ProductCardProps {
  product: Product
  onAdd: (product: Product) => void
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  const soldOut = product.stock === 0

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardActionArea component={RouterLink} to={`/products/${product.id}`} sx={{ flexGrow: 1 }}>
        <ProductImage src={product.imageUrl} alt={product.name} />
        <CardContent>
          <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
            <Chip size="small" label={product.category} />
            {product.type === 'DIGITAL' && <Chip size="small" color="info" label="Digital" />}
            {soldOut && <Chip size="small" color="error" label="Sold out" />}
          </Stack>
          <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
            {product.name}
          </Typography>
          <Typography variant="h6" color="primary">
            {formatMoney(product.price)}
          </Typography>
        </CardContent>
      </CardActionArea>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<AddShoppingCartIcon />}
          disabled={soldOut}
          aria-label={`Add ${product.name} to cart`}
          onClick={() => onAdd(product)}
        >
          Add to cart
        </Button>
      </CardActions>
    </Card>
  )
}
