import { Route, BrowserRouter as Router, Routes } from 'react-router-dom'

import Navbar from './components/Navbar'
import { CartProvider } from './context/CartContext'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ProductListPage from './pages/ProductListPage'

function App() {
  return (
    // CartProvider wraps the Router (rather than a single page) so cart
    // state survives navigating between pages -- e.g. adding an item on
    // the product page and still seeing it when you click through to /cart.
    <CartProvider>
      <Router>
        <Navbar />
        <main className="page">
          <Routes>
            <Route path="/" element={<ProductListPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
          </Routes>
        </main>
      </Router>
    </CartProvider>
  )
}

export default App
