import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { findProductById, getCatalogProducts } from '../data/products'
import { formatPrice } from '../utils/currency'

export function ProductPage() {
  const navigate = useNavigate()
  const { productId } = useParams()
  const catalogProducts = getCatalogProducts()
  const product = useMemo(() => findProductById(productId) ?? catalogProducts[0], [catalogProducts, productId])

  const [selectedColor, setSelectedColor] = useState(product?.colors[0]?.name ?? '')
  const [selectedDesignColor, setSelectedDesignColor] = useState(product?.designColors?.[0]?.name ?? '')
  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] ?? '')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name ?? '')
      setSelectedDesignColor(product.designColors?.[0]?.name ?? '')
      setSelectedSize(product.sizes[0] ?? '')
      setQuantity(1)
    }
  }, [product])

  if (!product) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>Produit introuvable</h1>
          <p>Le modèle demandé n’est plus disponible.</p>
          <Link className="button button-primary" to="/boutique">
            Retour à la boutique
          </Link>
        </div>
      </section>
    )
  }

  const designOptions = product.designColors ?? []
  const lockedDesignColors = product.id === 'onction-blanc'
    ? ['Bleu ciel', 'Rose']
    : product.id === 'onction-noir'
      ? ['Rouge bordeaux', 'Gris']
      : []
  const total = product.price * quantity

  return (
    <section className="section">
      <div className="container product-detail">
        <div className="product-gallery" aria-label="Galerie du produit">
          {product.gallery.map((image) => (
            <img key={image} src={image} alt={`${product.name} vue`} className="gallery-image" />
          ))}
        </div>

        <div className="product-info">
          <p className="eyebrow">{product.badge || 'Modèle essentiel'}</p>
          <h1>{product.name}</h1>
          <div className="product-price-detail">
            <span>{formatPrice(product.price)}</span>
            {product.originalPrice ? <span className="product-price-old">{formatPrice(product.originalPrice)}</span> : null}
          </div>
          <p className="promo-note">Jusqu’au 1er décembre : 8 500 FCFA. À partir du 1er décembre : 10 000 FCFA.</p>
          <p className="product-description">{product.description}</p>

          <div className="option-group">
            <label>Couleur du tee-shirt</label>
            <div className="color-swatches" aria-label="Choix de la couleur du tee-shirt">
              {product.colors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  className={`swatch ${selectedColor === color.name ? 'selected' : ''}`}
                  style={{ backgroundColor: color.hex }}
                  aria-label={color.name}
                  onClick={() => setSelectedColor(color.name)}
                />
              ))}
            </div>
          </div>

          {designOptions.length > 0 ? (
            <div className="option-group">
              <label>Couleur du design</label>
              <div className="color-swatches" aria-label="Choix de la couleur du design">
                {designOptions.map((color) => {
                  const isLocked = lockedDesignColors.includes(color.name)
                  return (
                    <button
                      key={color.name}
                      type="button"
                      className={`swatch ${selectedDesignColor === color.name ? 'selected' : ''} ${isLocked ? 'locked' : ''}`}
                      style={{ backgroundColor: color.hex, opacity: isLocked ? 0.35 : 1, cursor: isLocked ? 'not-allowed' : 'pointer' }}
                      aria-label={`${color.name}${isLocked ? ' (indisponible)' : ''}`}
                      disabled={isLocked}
                      onClick={() => {
                        if (!isLocked) {
                          setSelectedDesignColor(color.name)
                        }
                      }}
                    />
                  )
                })}
              </div>
            </div>
          ) : null}

          <div className="option-group">
            <label htmlFor="size-select">Taille</label>
            <select id="size-select" value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)}>
              {product.sizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          <div className="option-group quantity-group">
            <label htmlFor="quantity">Quantité</label>
            <div className="quantity-control">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Réduire la quantité">
                −
              </button>
              <input id="quantity" type="number" min="1" max="99" value={quantity} onChange={(e) => setQuantity(Number(e.target.value) || 1)} />
              <button type="button" onClick={() => setQuantity((value) => Math.min(9, value + 1))} aria-label="Augmenter la quantité">
                +
              </button>
            </div>
          </div>

          <div className="purchase-panel">
            <div>
              <span className="total-label">Total estimé</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <button
              type="button"
              className="button button-primary full-width"
              onClick={() =>
                navigate('/commande', {
                  state: {
                    productId: product.id,
                    selectedColor,
                    selectedDesignColor,
                    selectedSize,
                    quantity,
                  },
                })
              }
            >
              Commander
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
