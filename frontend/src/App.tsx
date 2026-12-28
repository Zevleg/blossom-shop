import { Button } from '@mui/material'
import { Link as RouterLink, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { EmptyState } from './components/PageState'
import { ProtectedRoute } from './components/ProtectedRoute'
import { LoginPage } from './features/auth/LoginPage'
import { RegisterPage } from './features/auth/RegisterPage'
import { CartPage } from './features/cart/CartPage'
import { OrderHistoryPage } from './features/orders/OrderHistoryPage'
import { ProductDetailPage } from './features/products/ProductDetailPage'
import { ProductListPage } from './features/products/ProductListPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ProductListPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="orders" element={<OrderHistoryPage />} />
        </Route>
        <Route
          path="*"
          element={
            <EmptyState
              title="Page not found"
              action={
                <Button variant="contained" component={RouterLink} to="/">
                  Go to products
                </Button>
              }
            />
          }
        />
      </Route>
    </Routes>
  )
}
