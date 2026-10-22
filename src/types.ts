export type ProductColor = {
  name: string
  value: string
  hex: string
}

export type Product = {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  badge?: string
  status: 'available' | 'limited'
  mainImage: string
  gallery: string[]
  colors: ProductColor[]
  designColors?: ProductColor[]
  sizes: string[]
}

export type OrderSubmissionPayload = {
  orderNumber?: string
  customerName: string
  phone: string
  productName: string
  productId: string
  color: string
  designColor?: string
  size: string
  quantity: number
  priceUnit: number
  totalAmount: number
  city: string
  neighborhood: string
  address: string
  comment?: string
  status: string
  submittedAt: string
}

export type AdminOrder = OrderSubmissionPayload & {
  id?: string
}
