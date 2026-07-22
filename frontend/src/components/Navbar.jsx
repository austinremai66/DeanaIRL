import { Link } from 'react-router-dom'

import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { itemCount } = useCart()

  return (
    <header className="navbar">
      <Link to="/" className="navbar__brand">
        Bare Bones Shop
      </Link>
      <nav className="navbar__links">
        <Link to="/">Products</Link>
        <Link to="/cart">Cart ({itemCount})</Link>
      </nav>
    </header>
  )
}
