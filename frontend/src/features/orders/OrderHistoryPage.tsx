import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  Pagination,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { ordersApi } from '../../api/orders'
import { EmptyState, ErrorState, LoadingState } from '../../components/PageState'
import { useFetch } from '../../hooks/useFetch'
import { formatDateTime, formatMoney } from '../../utils/format'

export function OrderHistoryPage() {
  const location = useLocation()
  const justOrdered = (location.state as { justOrdered?: boolean } | null)?.justOrdered === true
  const [page, setPage] = useState(0)
  const orders = useFetch((signal) => ordersApi.history(page, signal), String(page))

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        My orders
      </Typography>
      {justOrdered && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Thank you! Your order was placed successfully.
        </Alert>
      )}

      {orders.loading && <LoadingState label="Loading your orders…" />}
      {orders.error && <ErrorState message={orders.error} onRetry={orders.reload} />}

      {!orders.loading && orders.data && (
        <>
          {orders.data.content.length === 0 ? (
            <EmptyState
              title="You haven't placed any orders yet"
              action={
                <Button variant="contained" component={RouterLink} to="/">
                  Start shopping
                </Button>
              }
            />
          ) : (
            <Stack spacing={1}>
              {orders.data.content.map((order, index) => (
                <Accordion key={order.id} defaultExpanded={index === 0 && page === 0}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Stack direction="row" spacing={2} sx={{ width: '100%', flexWrap: 'wrap', alignItems: 'center' }}>
                      <Typography sx={{ fontWeight: 600 }}>Order #{order.id}</Typography>
                      <Typography color="text.secondary">{formatDateTime(order.createdAt)}</Typography>
                      <Chip size="small" label={order.status} color="success" variant="outlined" />
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography sx={{ fontWeight: 600 }}>{formatMoney(order.total)}</Typography>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ overflowX: 'auto' }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Product</TableCell>
                          <TableCell align="right">Unit price</TableCell>
                          <TableCell align="right">Qty</TableCell>
                          <TableCell align="right">Subtotal</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {order.items.map((item) => (
                          <TableRow key={item.productId}>
                            <TableCell>{item.productName}</TableCell>
                            <TableCell align="right">{formatMoney(item.unitPrice)}</TableCell>
                            <TableCell align="right">{item.quantity}</TableCell>
                            <TableCell align="right">{formatMoney(item.subtotal)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </AccordionDetails>
                </Accordion>
              ))}
              {orders.data.totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 2 }}>
                  <Pagination
                    count={orders.data.totalPages}
                    page={orders.data.page + 1}
                    onChange={(_, next) => setPage(next - 1)}
                    color="primary"
                  />
                </Box>
              )}
            </Stack>
          )}
        </>
      )}
    </>
  )
}
