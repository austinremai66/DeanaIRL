import { useEffect, useState } from 'react'

import { getProducts } from '../api/client'
import ProductCard from '../components/ProductCard'

export default function ProductListPage() {
  // Three explicit states (loading/error/data) rather than one combined
  // "status" enum -- a bare-bones amount of state machine for a page this
  // simple. A larger app would reach for a data-fetching library (React
  // Query, SWR) instead of hand-rolling this in every page -- see
  // ROADMAP.md.
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading products...</p>
  if (error) return <p className="error">Could not load products: {error}</p>

  return (
    <div>
      <h1>Products</h1>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
