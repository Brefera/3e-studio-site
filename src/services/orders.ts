import type { OrderSubmissionPayload } from '../types'

const defaultStatus = 'nouvelle'

function sanitizeText(value: string | undefined, fallback = ''): string {
  return value?.trim() || fallback
}

function sanitizeNumber(value: number | undefined, fallback = 0): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return fallback
  }

  return value
}

export async function submitOrder(payload: OrderSubmissionPayload) {
  const order = {
    ...payload,
    customerName: sanitizeText(payload.customerName),
    phone: sanitizeText(payload.phone),
    productName: sanitizeText(payload.productName),
    productId: sanitizeText(payload.productId),
    color: sanitizeText(payload.color),
    designColor: sanitizeText(payload.designColor),
    size: sanitizeText(payload.size),
    city: sanitizeText(payload.city),
    neighborhood: sanitizeText(payload.neighborhood),
    address: sanitizeText(payload.address),
    comment: sanitizeText(payload.comment),
    quantity: sanitizeNumber(payload.quantity, 1),
    priceUnit: sanitizeNumber(payload.priceUnit, 0),
    totalAmount: sanitizeNumber(payload.totalAmount, 0),
    status: sanitizeText(payload.status, defaultStatus),
    submittedAt: sanitizeText(payload.submittedAt, new Date().toISOString()),
  }

  if (!order.customerName || !order.phone || !order.productName || !order.size || !order.city || !order.neighborhood || !order.address) {
    throw new Error('Les informations obligatoires sont manquantes.')
  }

  if (order.quantity < 1 || order.priceUnit <= 0 || order.totalAmount <= 0) {
    throw new Error('La quantité et le montant de la commande sont invalides.')
  }

  const storageKey = '3e-studio-orders'
  const previous = JSON.parse(localStorage.getItem(storageKey) || '[]') as Array<OrderSubmissionPayload & { orderNumber?: string; demoMode?: boolean }>
  const orderNumber = `CMD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(previous.length + 1).padStart(3, '0')}`

  const savedOrder = {
    ...order,
    orderNumber,
    demoMode: true,
  }

  previous.push(savedOrder)
  localStorage.setItem(storageKey, JSON.stringify(previous))

  return {
    success: true,
    demoMode: true,
    orderNumber,
    message: 'Votre commande a bien été enregistrée. Notre équipe vous contactera pour la suite.',
  }
}
