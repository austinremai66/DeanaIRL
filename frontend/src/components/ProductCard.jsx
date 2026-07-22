import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  return (
    <Link to={`/products/${product.slug}`} className="product-card">
      {product.image_url && (
        <img src={product.image_url} alt={product.name} className="product-card__image" />
      )}
      <h3>{product.name}</h3>
      <p className="product-card__price">${product.price}</p>
    </Link>
  )
}
