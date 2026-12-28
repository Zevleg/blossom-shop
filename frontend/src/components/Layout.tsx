import LocalFloristIcon from '@mui/icons-material/LocalFlorist'
import LogoutIcon from '@mui/icons-material/Logout'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import {
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Link as RouterLink, Outlet } from 'react-router-dom'
import { logout } from '../store/authSlice'
import { selectCartCount } from '../store/cartSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

export function Layout() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const cartCount = useAppSelector(selectCartCount)
  const compact = useMediaQuery(useTheme().breakpoints.down('sm'))

  const handleLogout = () => {
    dispatch(logout())
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="primary" elevation={1}>
        <Toolbar sx={{ gap: 1 }}>
          <Button color="inherit" component={RouterLink} to="/" startIcon={<LocalFloristIcon />} sx={{ mr: 'auto' }}>
            <Typography variant="h6" component="span">
              Blossom
            </Typography>
          </Button>

          <Tooltip title="Cart">
            <IconButton color="inherit" component={RouterLink} to="/cart" aria-label={`Cart, ${cartCount} items`}>
              <Badge badgeContent={cartCount} color="secondary" showZero={false}>
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {user ? (
            <>
              <Tooltip title="My orders">
                <IconButton color="inherit" component={RouterLink} to="/orders" aria-label="My orders">
                  <ReceiptLongIcon />
                </IconButton>
              </Tooltip>
              {!compact && (
                <Typography variant="body2" sx={{ mx: 1 }}>
                  {user.name}
                </Typography>
              )}
              <Tooltip title="Log out">
                <IconButton color="inherit" onClick={handleLogout} aria-label="Log out">
                  <LogoutIcon />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <>
              <Button color="inherit" component={RouterLink} to="/login">
                Log in
              </Button>
              {!compact && (
                <Button color="inherit" variant="outlined" component={RouterLink} to="/register">
                  Sign up
                </Button>
              )}
            </>
          )}
        </Toolbar>
      </AppBar>

      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  )
}
