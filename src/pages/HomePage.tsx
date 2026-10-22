import { Link } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { getCatalogProducts } from '../data/products'

export function HomePage() {
  const featuredProducts = getCatalogProducts().slice(0, 2)

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">3E STUDIO</p>
            <h1>Onction — la puissance de Dieu.</h1>
            <p className="lead">
              3E STUDIO est une boutique chrétienne qui conçoit des designs inspirés, porteurs d’un message, d’une identité et d’une vision. Le premier drop, Onction, révèle la puissance de Dieu à travers une mode simple, forte et inspirée.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/boutique">
                Découvrir la collection
              </Link>
            </div>
          </div>

          <div className="hero-media">
            <img src="/images/banners/66a95424-e7ab-452e-bc57-50182b023126.JPG" alt="Collection de t-shirts Onction" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Collection</p>
              <h2>Les modèles du moment</h2>
            </div>
            <Link to="/boutique" className="text-link">
              Voir toute la boutique
            </Link>
          </div>

          <div className="product-grid three-up">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container split-panel">
          <div className="story-card">
            <p className="eyebrow">Notre identité</p>
            <h2>Une marque chrétienne inspirée par la foi.</h2>
            <p>
              3E STUDIO conçoit des designs inspirés avec un message qui révèle l’identité, la foi et la puissance de Dieu. Nous créons des pièces pour ceux qui veulent porter leur vérité, leur vocation et leur spiritualité avec élégance dans le quotidien.
            </p>
          </div>

          <div className="stats-block">
            <div>
              <strong>100%</strong>
              <span>Coton doux</span>
            </div>
            <div>
              <strong>4</strong>
              <span>Tailles disponibles</span>
            </div>
            <div>
              <strong>2</strong>
              <span>Modèles essentiels</span>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
