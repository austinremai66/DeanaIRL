import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { getOrder } from '../api/client'

export default function OrderConfirmationPage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getOrder(orderId)
      .then(setOrder)
      .catch((err) => setError(err.message))
  }, [orderId])

  if (error) return <p className="error">Could not load order: {error}</p>
  if (!order) return <p>Loading order...</p>

  return (
    <div>
      <h1>Thank you, {order.customer_name}!</h1>
      <p>
        Order #{order.id} confirmed. A receipt would normally be emailed to{' '}
        {order.customer_email} -- no real email is sent in this project (see ROADMAP.md).
      </p>
      <ul>
        {order.items.map((item) => (
          <li key={item.product}>
            {item.quantity}x {item.product_name} -- ${item.price_at_purchase}
          </li>
        ))}
      </ul>
      <p className="cart-total">Total: ${order.total_price}</p>
      <Link to="/">Continue shopping</Link>
    </div>
  )
}
