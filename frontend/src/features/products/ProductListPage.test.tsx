import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { productsApi } from '../../api/products'
import { buildProduct, renderWithProviders } from '../../test/utils'
import { ProductDetailPage } from './ProductDetailPage'
import { ProductListPage } from './ProductListPage'

vi.mock('../../api/products')

const page = (content = [buildProduct(), buildProduct({ id: 2, name: 'Ebook', type: 'DIGITAL', stock: null })]) => ({
  content,
  page: 0,
  size: 8,
  totalElements: content.length,
  totalPages: 1,
})

function renderList(route = '/') {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<ProductListPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
    </Routes>,
    { route },
  )
}

describe('ProductListPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(productsApi.categories).mockResolvedValue(['Books', 'Sports'])
    vi.mocked(productsApi.search).mockResolvedValue(page())
  })

  it('shows a loading state and then the products', async () => {
    renderList()

    expect(screen.getByRole('status')).toHaveTextContent('Loading products')
    expect(await screen.findByText('Running Shoes')).toBeInTheDocument()
    expect(screen.getByText('Ebook')).toBeInTheDocument()
    expect(screen.getByText('2 products')).toBeInTheDocument()
  })

  it('reads the filters from the URL', async () => {
    renderList('/?name=shoe&minPrice=10&maxPrice=80&sort=price,desc&page=2')

    await screen.findByText('Running Shoes')

    expect(productsApi.search).toHaveBeenCalledWith(
      { name: 'shoe', category: undefined, minPrice: 10, maxPrice: 80, sort: 'price,desc', page: 1, size: 8 },
      expect.any(AbortSignal),
    )
    expect(screen.getByLabelText('Name')).toHaveValue('shoe')
  })

  it('applies the filters entered in the form', async () => {
    renderList()
    await screen.findByText('Running Shoes')

    await userEvent.type(screen.getByLabelText('Name'), 'ebook')
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Books')
    await userEvent.type(screen.getByLabelText('Max price'), '20')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    await vi.waitFor(() =>
      expect(productsApi.search).toHaveBeenLastCalledWith(
        expect.objectContaining({ name: 'ebook', category: 'Books', maxPrice: 20 }),
        expect.any(AbortSignal),
      ),
    )
  })

  it('rejects an inverted price range without searching again', async () => {
    renderList()
    await screen.findByText('Running Shoes')
    vi.mocked(productsApi.search).mockClear()

    await userEvent.type(screen.getByLabelText('Min price'), '50')
    await userEvent.type(screen.getByLabelText('Max price'), '10')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByText('Must not be lower than the minimum price')).toBeInTheDocument()
    expect(productsApi.search).not.toHaveBeenCalled()
  })

  it('shows an empty state', async () => {
    vi.mocked(productsApi.search).mockResolvedValue(page([]))
    renderList()

    expect(await screen.findByText('No products found')).toBeInTheDocument()
  })

  it('shows an error and retries', async () => {
    vi.mocked(productsApi.search).mockRejectedValueOnce(new Error('Server exploded'))
    renderList()

    expect(await screen.findByText('Server exploded')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByText('Running Shoes')).toBeInTheDocument()
  })

  it('adds a product to the cart', async () => {
    const { store } = renderList()

    await userEvent.click(await screen.findByRole('button', { name: 'Add Running Shoes to cart' }))

    expect(store.getState().cart.items).toMatchObject([{ productId: 1, quantity: 1 }])
    expect(await screen.findByText('Running Shoes added to cart')).toBeInTheDocument()
  })

  it('disables the button for sold out products', async () => {
    vi.mocked(productsApi.search).mockResolvedValue(page([buildProduct({ stock: 0 })]))
    renderList()

    expect(await screen.findByRole('button', { name: 'Add Running Shoes to cart' })).toBeDisabled()
    expect(screen.getByText('Sold out')).toBeInTheDocument()
  })

  it('navigates to the detail page and adds the chosen quantity', async () => {
    vi.mocked(productsApi.get).mockResolvedValue(buildProduct({ stock: 3 }))
    const { store } = renderList()

    await userEvent.click(await screen.findByRole('link', { name: /Running Shoes/ }))
    const detail = await screen.findByRole('heading', { name: 'Running Shoes' })
    expect(detail).toBeInTheDocument()
    expect(screen.getByText('3 in stock')).toBeInTheDocument()

    const increase = screen.getByRole('button', { name: 'Increase quantity of Running Shoes' })
    await userEvent.click(increase)
    await userEvent.click(increase)
    expect(increase).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))

    expect(store.getState().cart.items[0].quantity).toBe(3)
  })

  it('shows digital product details on the detail page', async () => {
    vi.mocked(productsApi.get).mockResolvedValue(buildProduct({ type: 'DIGITAL', stock: null, weightKg: null }))
    renderWithProviders(
      <Routes>
        <Route path="/products/:id" element={<ProductDetailPage />} />
      </Routes>,
      { route: '/products/1' },
    )

    const delivery = await screen.findByText('Instant download after purchase')
    expect(within(delivery.parentElement!).queryByText('Weight')).not.toBeInTheDocument()
  })

  it('reports an invalid product id', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/products/:id" element={<ProductDetailPage />} />
      </Routes>,
      { route: '/products/abc' },
    )

    expect(await screen.findByText('Product not found')).toBeInTheDocument()
    expect(productsApi.get).not.toHaveBeenCalled()
  })
})
