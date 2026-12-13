import { Link } from 'react-router-dom'
import { holidayPromoNote, isHolidayPromoActive } from '../data/products'
import type { Product } from '../types'
import { formatPrice } from '../utils/currency'

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/produit/${product.id}`} className="product-card-link" aria-label={`Consulter ${product.name}`}>
      <article className="product-card">
        <div className="product-image-wrap">
          <img src={product.mainImage} alt={product.name} className="product-image" />
        </div>

        <div className="product-meta">
          <div className="product-line">
            <span className="badge subtle">{product.badge || product.status}</span>
            <div className="price-stack">
              <span className="product-price">{formatPrice(product.price)}</span>
              {product.originalPrice ? <span className="product-price-old">{formatPrice(product.originalPrice)}</span> : null}
            </div>
          </div>

          {isHolidayPromoActive ? <p className="promo-caption">{holidayPromoNote}</p> : null}

          <h3>{product.name}</h3>
          <span className="text-link">Consulter le produit</span>
        </div>
      </article>
    </Link>
  )
}
