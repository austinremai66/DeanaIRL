import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { createOrder } from '../api/client'
import { useCart } from '../context/CartContext'

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const navigate = useNavigate()

  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      // No payment form here on purpose -- there's no real payment
      // processor wired up (see ROADMAP.md). The backend marks every order
      // as paid immediately; this form only collects who the order is for.
      const order = await createOrder({
        customer_name: customerName,
        customer_email: customerEmail,
        items: items.map(({ product, quantity }) => ({
          product_id: product.id,
          quantity,
        })),
      })
      clearCart()
      navigate(`/order-confirmation/${order.id}`)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return <p>Your cart is empty -- add something before checking out.</p>
  }

  return (
    <div>
      <h1>Checkout</h1>
      <form onSubmit={handleSubmit} className="checkout-form">
        <label>
          Name
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </label>

        <p className="cart-total">Total: ${totalPrice.toFixed(2)}</p>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Placing order...' : 'Place Order'}
        </button>
      </form>
    </div>
  )
}
