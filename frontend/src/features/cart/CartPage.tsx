import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import {
  Alert,
  Avatar,
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../../api/errors'
import { ordersApi } from '../../api/orders'
import { EmptyState } from '../../components/PageState'
import { QuantityStepper } from '../../components/QuantityStepper'
import { clearCart, removeItem, selectCartTotal, setQuantity, MAX_QUANTITY_PER_ITEM } from '../../store/cartSlice'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { formatMoney } from '../../utils/format'

export function CartPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const items = useAppSelector((state) => state.cart.items)
  const total = useAppSelector(selectCartTotal)
  const isAuthenticated = useAppSelector((state) => state.auth.token !== null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        hint="Add some products to get started."
        action={
          <Button variant="contained" component={RouterLink} to="/">
            Browse products
          </Button>
        }
      />
    )
  }

  const checkout = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await ordersApi.place({
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      })
      dispatch(clearCart())
      navigate('/orders', { state: { justOrdered: true } })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Shopping cart
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Paper sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="center">Quantity</TableCell>
              <TableCell align="right">Subtotal</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.productId}>
                <TableCell>
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                    <Avatar variant="rounded" src={item.imageUrl ?? undefined} alt="" />
                    <Typography component={RouterLink} to={`/products/${item.productId}`} color="inherit">
                      {item.name}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell align="right">{formatMoney(item.price)}</TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'inline-flex' }}>
                    <QuantityStepper
                      label={item.name}
                      value={item.quantity}
                      max={Math.min(item.maxQuantity ?? MAX_QUANTITY_PER_ITEM, MAX_QUANTITY_PER_ITEM)}
                      onChange={(quantity) => dispatch(setQuantity({ productId: item.productId, quantity }))}
                    />
                  </Box>
                </TableCell>
                <TableCell align="right">{formatMoney(item.price * item.quantity)}</TableCell>
                <TableCell align="right">
                  <IconButton aria-label={`Remove ${item.name}`} onClick={() => dispatch(removeItem(item.productId))}>
                    <DeleteOutlinedIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mt: 3, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Button color="inherit" onClick={() => dispatch(clearCart())}>
          Empty cart
        </Button>
        <Stack direction="row" spacing={3} sx={{ alignItems: 'center' }}>
          <Typography variant="h5">Total: {formatMoney(total)}</Typography>
          <Button variant="contained" size="large" disabled={submitting} onClick={checkout}>
            {submitting ? 'Placing order…' : isAuthenticated ? 'Place order' : 'Log in to order'}
          </Button>
        </Stack>
      </Stack>
    </>
  )
}
