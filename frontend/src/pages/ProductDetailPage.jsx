import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { getProduct } from '../api/client'
import { useCart } from '../context/CartContext'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const { addItem } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setLoading(true)
    setAdded(false)
    getProduct(slug)
      .then(setProduct)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <p>Loading product...</p>
  if (error) return <p className="error">Could not load product: {error}</p>
  if (!product) return null

  function handleAddToCart() {
    addItem(product, quantity)
    // A toast/notification library would be the "real" way to confirm this
    // action; a simple inline message avoids pulling in a dependency for a
    // bare-bones project.
    setAdded(true)
  }

  return (
    <div className="product-detail">
      {product.image_url && <img src={product.image_url} alt={product.name} />}
      <div>
        <h1>{product.name}</h1>
        <p className="product-detail__price">${product.price}</p>
        <p>{product.description}</p>
        <p className="product-detail__stock">{product.stock} in stock</p>

        <div className="product-detail__add">
          <input
            type="number"
            min="1"
            max={product.stock}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
          <button onClick={handleAddToCart} disabled={product.stock < 1}>
            Add to Cart
          </button>
        </div>
        {added && <p className="success">Added to cart.</p>}
      </div>
    </div>
  )
}
