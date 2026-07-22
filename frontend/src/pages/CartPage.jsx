import { Link } from 'react-router-dom'

import { useCart } from '../context/CartContext'

export default function CartPage() {
  const { items, totalPrice, updateQuantity, removeItem } = useCart()

  if (items.length === 0) {
    return (
      <div>
        <h1>Cart</h1>
        <p>
          Your cart is empty. <Link to="/">Browse products</Link>.
        </p>
      </div>
    )
  }

  return (
    <div>
      <h1>Cart</h1>
      <table className="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Subtotal</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map(({ product, quantity }) => (
            <tr key={product.id}>
              <td>{product.name}</td>
              <td>${product.price}</td>
              <td>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => updateQuantity(product.id, Number(e.target.value))}
                />
              </td>
              <td>${(Number(product.price) * quantity).toFixed(2)}</td>
              <td>
                <button onClick={() => removeItem(product.id)}>Remove</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="cart-total">Total: ${totalPrice.toFixed(2)}</p>
      <Link to="/checkout">
        <button>Proceed to Checkout</button>
      </Link>
    </div>
  )
}
