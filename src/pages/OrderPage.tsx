import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { findProductById, getCatalogProducts } from '../data/products'
import { formatPrice } from '../utils/currency'

const WHATSAPP_NUMBER = '2250506143547'

type FormState = {
  firstName: string
  lastName: string
  phone: string
  city: string
  neighborhood: string
  address: string
  color: string
  designColor: string
  size: string
  quantity: number
  comment: string
}

function createOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = String(Math.floor(Math.random() * 900 + 100))
  return `CMD-${datePart}-${randomPart}`
}

export function OrderPage() {
  const location = useLocation() as {
    state?: { productId?: string; selectedColor?: string; selectedDesignColor?: string; selectedSize?: string; quantity?: number }
  }
  const catalogProducts = getCatalogProducts()
  const dataProduct = findProductById(location.state?.productId) ?? catalogProducts[0]

  const [form, setForm] = useState<FormState>({
    firstName: '',
    lastName: '',
    phone: '',
    city: '',
    neighborhood: '',
    address: '',
    color: location.state?.selectedColor ?? dataProduct.colors[0]?.name ?? '',
    designColor: location.state?.selectedDesignColor ?? dataProduct.designColors?.[0]?.name ?? dataProduct.colors[0]?.name ?? '',
    size: location.state?.selectedSize ?? dataProduct.sizes[0] ?? '',
    quantity: location.state?.quantity ?? 1,
    comment: '',
  })

  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [whatsappUrl, setWhatsappUrl] = useState('')
  const [submittedOrder, setSubmittedOrder] = useState<{
    customerName: string
    phone: string
    city: string
    neighborhood: string
    address: string
    productName: string
    color: string
    designColor: string
    size: string
    quantity: number
    totalAmount: number
  } | null>(null)

  const unitPrice = dataProduct.price
  const totalAmount = unitPrice * form.quantity

  const handleChange = (field: keyof FormState, value: string | number) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!form.firstName || !form.lastName || !form.phone || !form.city || !form.neighborhood || !form.address || !form.size) {
      setError('Veuillez remplir tous les champs obligatoires.')
      return
    }

    const customerName = `${form.firstName} ${form.lastName}`.trim()
    const productName = dataProduct.name
    const selectedColor = form.color || dataProduct.colors[0]?.name || 'Standard'
    const selectedDesignColor = form.designColor || dataProduct.designColors?.[0]?.name || selectedColor
    const total = unitPrice * form.quantity

    const whatsappMessage = [
      'Bonjour 3E STUDIO,',
      'je souhaite commander le produit suivant :',
      `- Produit : ${productName}`,
      `- Couleur tee-shirt : ${selectedColor}`,
      `- Couleur design : ${selectedDesignColor}`,
      `- Taille : ${form.size}`,
      `- Quantité : ${form.quantity}`,
      `- Prix total : ${formatPrice(total)}`,
      '',
      'Informations client :',
      `- Nom : ${customerName}`,
      `- Téléphone : ${form.phone}`,
      `- Ville : ${form.city}`,
      `- Quartier : ${form.neighborhood}`,
      `- Adresse : ${form.address}`,
      form.comment ? `- Commentaire : ${form.comment}` : '',
      '',
      'Merci de me confirmer la disponibilité et le paiement.',
    ]
      .filter(Boolean)
      .join('\n')

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`

    setIsSubmitting(true)

    const confirmation = {
      customerName,
      phone: form.phone,
      city: form.city,
      neighborhood: form.neighborhood,
      address: form.address,
      productName,
      color: selectedColor,
      designColor: selectedDesignColor,
      size: form.size,
      quantity: form.quantity,
      totalAmount: total,
    }

    setSubmittedOrder(confirmation)
    setOrderNumber(createOrderNumber())
    setWhatsappUrl(url)
    setSuccessMessage('Vérification réussie : votre commande est prête. Ouvrez WhatsApp pour finaliser votre commande.')
    setIsSubmitting(false)

    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (successMessage && submittedOrder) {
    return (
      <section className="section">
        <div className="container">
          <div className="order-confirmation-shell">
            <div className="order-confirmation-card">
              <p className="eyebrow">Vérification</p>
              <h1>Commande confirmée</h1>
              <p className="success-message">{successMessage}</p>

              <div className="order-code-box">
                <span>Code de commande</span>
                <strong>{orderNumber || 'CMD-ENREGISTREE'}</strong>
              </div>

              {whatsappUrl ? (
                <a className="button button-primary full-width" href={whatsappUrl} target="_blank" rel="noreferrer">
                  Ouvrir WhatsApp
                </a>
              ) : null}

              <div className="summary-card confirmation-summary">
                <div className="summary-product">
                  <img src={dataProduct.mainImage} alt={dataProduct.name} />
                  <div>
                    <h3>{submittedOrder.productName}</h3>
                    <p>{submittedOrder.color} • {submittedOrder.designColor} • {submittedOrder.size}</p>
                  </div>
                </div>

                <dl className="summary-list">
                  <div>
                    <dt>Client</dt>
                    <dd>{submittedOrder.customerName}</dd>
                  </div>
                  <div>
                    <dt>Téléphone</dt>
                    <dd>{submittedOrder.phone}</dd>
                  </div>
                  <div>
                    <dt>Ville</dt>
                    <dd>{submittedOrder.city}</dd>
                  </div>
                  <div>
                    <dt>Quartier</dt>
                    <dd>{submittedOrder.neighborhood}</dd>
                  </div>
                  <div>
                    <dt>Adresse</dt>
                    <dd>{submittedOrder.address}</dd>
                  </div>
                  <div>
                    <dt>Quantité</dt>
                    <dd>{submittedOrder.quantity}</dd>
                  </div>
                  <div className="summary-total">
                    <dt>Montant total</dt>
                    <dd>{formatPrice(submittedOrder.totalAmount)}</dd>
                  </div>
                </dl>
              </div>

              <Link className="button button-primary full-width" to="/boutique">
                Retour à la boutique
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="section-header left-align">
            <div>
              <p className="eyebrow">Commande</p>
              <h1>Confirmer ma commande</h1>
            </div>
          </div>

          <div className="field-grid two-up">
            <label>
              <span>Prénom</span>
              <input value={form.firstName} onChange={(event) => handleChange('firstName', event.target.value)} required />
            </label>
            <label>
              <span>Nom</span>
              <input value={form.lastName} onChange={(event) => handleChange('lastName', event.target.value)} required />
            </label>
          </div>

          <label>
            <span>Téléphone</span>
            <input value={form.phone} onChange={(event) => handleChange('phone', event.target.value)} required />
          </label>

          <div className="field-grid two-up">
            <label>
              <span>Ville / Commune</span>
              <input value={form.city} onChange={(event) => handleChange('city', event.target.value)} required />
            </label>
            <label>
              <span>Quartier</span>
              <input value={form.neighborhood} onChange={(event) => handleChange('neighborhood', event.target.value)} required />
            </label>
          </div>

          <label>
            <span>Adresse ou indications complémentaires</span>
            <textarea value={form.address} onChange={(event) => handleChange('address', event.target.value)} required rows={4} />
          </label>

          <div className="field-grid three-up">
            <label>
              <span>Modèle</span>
              <input value={dataProduct.name} readOnly />
            </label>
            <label>
              <span>Couleur du tee-shirt</span>
              <select value={form.color} onChange={(event) => handleChange('color', event.target.value)}>
                {dataProduct.colors.map((color) => (
                  <option key={color.name} value={color.name}>
                    {color.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Couleur du design</span>
              <select value={form.designColor} onChange={(event) => handleChange('designColor', event.target.value)}>
                {(dataProduct.designColors ?? dataProduct.colors).map((color) => (
                  <option key={color.name} value={color.name}>
                    {color.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="field-grid one-up">
            <label>
              <span>Taille</span>
              <select value={form.size} onChange={(event) => handleChange('size', event.target.value)}>
                {dataProduct.sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="field-grid two-up">
            <label>
              <span>Quantité</span>
              <input type="number" min="1" value={form.quantity} onChange={(event) => handleChange('quantity', Number(event.target.value) || 1)} required />
            </label>
            <label>
              <span>Commentaire</span>
              <input value={form.comment} onChange={(event) => handleChange('comment', event.target.value)} />
            </label>
          </div>

          {error ? <p className="error-message">{error}</p> : null}

          <button type="submit" className="button button-primary full-width" disabled={isSubmitting}>
            {isSubmitting ? 'Enregistrement…' : 'Confirmer ma commande'}
          </button>
        </form>

        <aside className="summary-card">
          <p className="eyebrow">Récapitulatif</p>
          <div className="summary-product">
            <img src={dataProduct.mainImage} alt={dataProduct.name} />
            <div>
              <h3>{dataProduct.name}</h3>
              <p>{form.color || dataProduct.colors[0]?.name} • {form.designColor || dataProduct.designColors?.[0]?.name || form.color} • {form.size}</p>
            </div>
          </div>

          <dl className="summary-list">
            <div>
              <dt>Modèle</dt>
              <dd>{dataProduct.name}</dd>
            </div>
            <div>
              <dt>Design</dt>
              <dd>{form.designColor || dataProduct.designColors?.[0]?.name || form.color}</dd>
            </div>
            <div>
              <dt>Taille</dt>
              <dd>{form.size}</dd>
            </div>
            <div>
              <dt>Quantité</dt>
              <dd>{form.quantity}</dd>
            </div>
            <div>
              <dt>Prix unitaire</dt>
              <dd>{formatPrice(unitPrice)}</dd>
            </div>
            <div className="summary-total">
              <dt>Montant total estimé</dt>
              <dd>{formatPrice(totalAmount)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
