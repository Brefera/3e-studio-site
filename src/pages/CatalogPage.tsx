import { ProductCard } from '../components/ProductCard'
import { getCatalogProducts } from '../data/products'

export function CatalogPage() {
  const products = getCatalogProducts()

  return (
    <section className="section">
      <div className="container">
        <div className="section-header catalog-header">
          <div>
            <p className="eyebrow">Boutique</p>
            <h1>La collection</h1>
          </div>
        </div>

        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
