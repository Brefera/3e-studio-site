import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { defaultProducts, getCatalogProducts } from '../data/products'
import type { Product } from '../types'
import { deleteProductById, getAdminOrders, logoutAdmin, updateOrderStatus, upsertProduct } from '../services/adminData'

const emptyForm = {
  id: '',
  name: '',
  description: '',
  price: 8500,
  originalPrice: 10000,
  badge: 'Lancement',
  status: 'available' as Product['status'],
  mainImage: '/images/products/tshirt-blanc.png',
  gallery: ['/images/products/blanc2.jpeg'],
  colors: 'Blanc',
  designColors: 'Noir, Bleu ciel',
  sizes: 'M, L, XL, XXL',
}

function parseCommaSeparated(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function formatColorList(value: string) {
  return parseCommaSeparated(value).map((name) => ({
    name,
    value: name.toLowerCase().replace(/[^a-z]/g, ''),
    hex: '#111111',
  }))
}

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>(() => getCatalogProducts())
  const [orders, setOrders] = useState(() => getAdminOrders())
  const [form, setForm] = useState(emptyForm)
  const [selectedProductId, setSelectedProductId] = useState('')

  useEffect(() => {
    const syncProducts = () => setProducts(getCatalogProducts())
    const syncOrders = () => setOrders(getAdminOrders())

    window.addEventListener('catalog:updated', syncProducts)
    window.addEventListener('orders:updated', syncOrders)

    return () => {
      window.removeEventListener('catalog:updated', syncProducts)
      window.removeEventListener('orders:updated', syncOrders)
    }
  }, [])

  const totalRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
    [orders],
  )

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) {
      return
    }

    const urlPromises = files.map(
      (file) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result || ''))
          reader.readAsDataURL(file)
        }),
    )

    Promise.all(urlPromises).then((urls) => {
      const newImages = urls.filter(Boolean)
      setForm((current) => ({
        ...current,
        mainImage: current.mainImage || newImages[0] || current.mainImage,
        gallery: [...(current.gallery || []), ...newImages],
      }))
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const sanitizedSizes = parseCommaSeparated(form.sizes)
    const mainColors = formatColorList(form.colors)
    const decorativeColors = formatColorList(form.designColors)

    const product: Product = {
      id: form.id || form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-'),
      name: form.name,
      description: form.description,
      price: Number(form.price) || 0,
      originalPrice: Number(form.originalPrice) || undefined,
      badge: form.badge || 'Lancement',
      status: form.status,
      mainImage: form.mainImage || defaultProducts[0]?.mainImage || '/images/products/tshirt-blanc.png',
      gallery: (form.gallery || []).filter(Boolean),
      colors: mainColors.length ? mainColors : [{ name: 'Blanc', value: 'white', hex: '#f5f1ea' }],
      designColors: decorativeColors.length
        ? decorativeColors
        : [{ name: 'Noir', value: 'black', hex: '#1d1d1f' }],
      sizes: sanitizedSizes.length ? sanitizedSizes : ['M', 'L', 'XL', 'XXL'],
    }

    const nextProducts = upsertProduct(product)
    setProducts(nextProducts)
    setSelectedProductId(product.id)
    setForm({
      ...emptyForm,
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      originalPrice: product.originalPrice || 10000,
      badge: product.badge || 'Lancement',
      status: product.status,
      mainImage: product.mainImage,
      gallery: product.gallery,
      colors: product.colors.map((color) => color.name).join(', '),
      designColors: (product.designColors || []).map((color) => color.name).join(', '),
      sizes: product.sizes.join(', '),
    })
  }

  const handleEdit = (product: Product) => {
    setSelectedProductId(product.id)
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      originalPrice: product.originalPrice ?? 10000,
      badge: product.badge || 'Lancement',
      status: product.status,
      mainImage: product.mainImage,
      gallery: product.gallery,
      colors: product.colors.map((color) => color.name).join(', '),
      designColors: (product.designColors || []).map((color) => color.name).join(', '),
      sizes: product.sizes.join(', '),
    })
  }

  const handleDelete = (id: string) => {
    const next = deleteProductById(id)
    setProducts(next)
    if (selectedProductId === id) {
      setSelectedProductId('')
      setForm(emptyForm)
    }
  }

  const handleChangeStatus = (orderId: string, status: 'encours' | 'livre' | 'retourne') => {
    const nextOrders = updateOrderStatus(orderId, status)
    setOrders(nextOrders)
  }

  const handleLogout = () => {
    logoutAdmin()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <div className="container admin-panel">
        <div className="admin-toolbar">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h1>3E STUDIO</h1>
          </div>
          <div className="admin-actions">
            <button type="button" className="button button-primary admin-compact-button" onClick={() => setForm(emptyForm)}>
              Nouveau produit
            </button>
            <button type="button" className="button admin-compact-button admin-danger" onClick={handleLogout}>
              Déconnexion
            </button>
          </div>
        </div>

        <div className="admin-layout">
          <div>
            <section className="admin-section">
              <div className="admin-toolbar">
                <h2>{selectedProductId ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
              </div>

              <form className="admin-form" onSubmit={handleSubmit}>
                <div className="admin-grid">
                  <label>
                    <span>Nom du produit</span>
                    <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
                  </label>

                  <label>
                    <span>Badge</span>
                    <input value={form.badge} onChange={(event) => setForm({ ...form, badge: event.target.value })} />
                  </label>
                </div>

                <label>
                  <span>Description</span>
                  <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
                </label>

                <div className="admin-grid">
                  <label>
                    <span>Prix</span>
                    <input type="number" value={form.price} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} required />
                  </label>

                  <label>
                    <span>Prix avant</span>
                    <input type="number" value={form.originalPrice} onChange={(event) => setForm({ ...form, originalPrice: Number(event.target.value) })} />
                  </label>
                </div>

                <div className="admin-grid">
                  <label>
                    <span>Statut</span>
                    <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Product['status'] })}>
                      <option value="available">Disponible</option>
                      <option value="limited">Limité</option>
                    </select>
                  </label>

                  <label>
                    <span>Tailles</span>
                    <input value={form.sizes} onChange={(event) => setForm({ ...form, sizes: event.target.value })} />
                  </label>
                </div>

                <label>
                  <span>Couleurs du tee-shirt</span>
                  <input value={form.colors} onChange={(event) => setForm({ ...form, colors: event.target.value })} />
                </label>

                <label>
                  <span>Couleurs du design</span>
                  <input value={form.designColors} onChange={(event) => setForm({ ...form, designColors: event.target.value })} />
                </label>

                <label>
                  <span>Image principale</span>
                  <input value={form.mainImage} onChange={(event) => setForm({ ...form, mainImage: event.target.value })} />
                </label>

                <label>
                  <span>Galerie d’images</span>
                  <textarea
                    value={(form.gallery || []).join('\n')}
                    onChange={(event) => setForm({ ...form, gallery: event.target.value.split(/\n|,/).map((item) => item.trim()).filter(Boolean) })}
                  />
                </label>

                <label>
                  <span>Uploader des images</span>
                  <input type="file" accept="image/*" multiple onChange={handleFileUpload} />
                </label>

                <div className="admin-actions">
                  <button type="submit" className="button button-primary">
                    Enregistrer
                  </button>
                  {selectedProductId ? (
                    <button type="button" className="button admin-danger" onClick={() => handleDelete(selectedProductId)}>
                      Supprimer
                    </button>
                  ) : null}
                </div>
              </form>
            </section>
          </div>

          <div>
            <section className="admin-section">
              <div className="admin-toolbar">
                <h2>Produits</h2>
                <span>{products.length} éléments</span>
              </div>

              <div className="admin-list">
                {products.map((product) => (
                  <div key={product.id} className="admin-product-row">
                    <img src={product.mainImage} alt={product.name} />
                    <div>
                      <strong>{product.name}</strong>
                      <div>{product.price.toLocaleString('fr-FR')} FCFA</div>
                      <div>{product.sizes.join(', ')}</div>
                    </div>
                    <div className="admin-actions">
                      <button type="button" className="button admin-compact-button" onClick={() => handleEdit(product)}>
                        Modifier
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-section">
              <div className="admin-toolbar">
                <h2>Commandes</h2>
                <span>{totalRevenue.toLocaleString('fr-FR')} FCFA</span>
              </div>

              <div className="admin-list">
                {orders.length === 0 ? (
                  <p className="muted">Aucune commande pour le moment.</p>
                ) : (
                  orders.map((order) => (
                    <div key={order.orderNumber || order.id || `${order.customerName}-${order.phone}`} className="admin-order-row">
                      <div>
                        <strong>{order.customerName}</strong>
                        <div>
                          {order.productName} • {order.size} • {order.quantity} x {Number(order.priceUnit || 0).toLocaleString('fr-FR')} FCFA
                        </div>
                        <div className="muted">{order.city} • {order.neighborhood}</div>
                      </div>

                      <div className="admin-actions">
                        <span className={`admin-status status-${order.status || 'nouvelle'}`}>
                          {order.status === 'encours' ? 'En cours' : order.status === 'livre' ? 'Livré' : order.status === 'retourne' ? 'Retourné' : 'Nouvelle'}
                        </span>
                        <button type="button" className="button admin-compact-button" onClick={() => handleChangeStatus(order.orderNumber || order.id || order.customerName, 'encours')}>
                          En cours
                        </button>
                        <button type="button" className="button admin-compact-button" onClick={() => handleChangeStatus(order.orderNumber || order.id || order.customerName, 'livre')}>
                          Livrer
                        </button>
                        <button type="button" className="button admin-compact-button admin-danger" onClick={() => handleChangeStatus(order.orderNumber || order.id || order.customerName, 'retourne')}>
                          Retourner
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
