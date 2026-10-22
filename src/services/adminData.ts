import type { AdminOrder, Product } from '../types'
import { defaultProducts, getCatalogProducts, saveCatalogProducts } from '../data/products'

export const ADMIN_EMAIL = 'admin@3estudio.com'
export const ADMIN_PASSWORD = '3estudio2025'

export function isAdminAuthenticated() {
  if (typeof window === 'undefined') {
    return false
  }

  return localStorage.getItem('3e-studio-admin') === '1'
}

export function loginAdmin(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()

  if (normalizedEmail === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    localStorage.setItem('3e-studio-admin', '1')
    return true
  }

  return false
}

export function logoutAdmin() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('3e-studio-admin')
  }
}

export function getAdminOrders(): AdminOrder[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = localStorage.getItem('3e-studio-orders')
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveAdminOrders(orders: AdminOrder[]) {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.setItem('3e-studio-orders', JSON.stringify(orders))
  window.dispatchEvent(new CustomEvent('orders:updated'))
}

export function updateOrderStatus(id: string, status: 'encours' | 'livre' | 'retourne') {
  const orders = getAdminOrders()
  const updated = orders.map((order) => {
    const currentId = order.orderNumber || order.id
    if (currentId === id) {
      return { ...order, status }
    }

    return order
  })

  saveAdminOrders(updated)
  return updated
}

export function seedDefaultProducts() {
  if (typeof window === 'undefined') {
    return
  }

  const existing = getCatalogProducts()
  if (!existing || existing.length === 0) {
    saveCatalogProducts(defaultProducts)
  }
}

export function upsertProduct(product: Product) {
  const current = getCatalogProducts()
  const next = current.some((item) => item.id === product.id)
    ? current.map((item) => (item.id === product.id ? product : item))
    : [...current, product]

  saveCatalogProducts(next)
  return next
}

export function deleteProductById(id: string) {
  const next = getCatalogProducts().filter((product) => product.id !== id)
  saveCatalogProducts(next)
  return next
}
