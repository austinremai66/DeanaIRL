import { createContext, useContext, useEffect, useMemo, useState } from 'react'

// The cart lives entirely in the browser (React state + localStorage),
// not on the Django server. A "real" store often keeps cart state
// server-side tied to a user session, but that requires either user
// accounts or session-cookie plumbing -- both out of scope for a bare-bones
// build (see ROADMAP.md). Client-side cart state is simpler and is exactly
// what most e-commerce sites do anyway *before* you log in.

const CartContext = createContext(null)

const STORAGE_KEY = 'cart'

function readInitialCart() {
  // Guards against a corrupted/old localStorage value throwing during
  // startup and blanking the whole app -- fall back to an empty cart.
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  // Cart shape: an array of { product, quantity }, where `product` is the
  // full product object (id, name, price, ...) as returned by the API.
  // Storing the full object (not just an id) means the cart/checkout pages
  // can render name/price without re-fetching every product on every visit.
  const [items, setItems] = useState(readInitialCart)

  // Persist to localStorage on every change so the cart survives a page
  // refresh or the browser being closed and reopened.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function addItem(product, quantity = 1) {
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      return [...current, { product, quantity }]
    })
  }

  function removeItem(productId) {
    setItems((current) => current.filter((item) => item.product.id !== productId))
  }

  function updateQuantity(productId, quantity) {
    if (quantity < 1) {
      removeItem(productId)
      return
    }
    setItems((current) =>
      current.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    )
  }

  function clearCart() {
    setItems([])
  }

  // useMemo so consumers that only care about e.g. `itemCount` don't
  // re-render on every keystroke elsewhere in the app -- cheap here, but a
  // good habit for context values that get read widely.
  const value = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0
    )
    return { items, itemCount, totalPrice, addItem, removeItem, updateQuantity, clearCart }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
