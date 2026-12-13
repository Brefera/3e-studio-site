import type { Product } from '../types'

const HOLIDAY_PROMO_END = new Date(2027, 0, 1).getTime()
export const isHolidayPromoActive = Date.now() < HOLIDAY_PROMO_END
export const holidayPromoNote = 'Promo Noël & Nouvel An : 8 000 FCFA jusqu’au 1er janvier 2027.'
const tshirtPrice = isHolidayPromoActive ? 8000 : 8500
const tshirtBadge = isHolidayPromoActive ? 'Promo Noël' : 'Lancement'

export const defaultProducts: Product[] = [
  {
    id: 'onction-blanc',
    name: 'Onction Blanc',
    description:
      'Un tee-shirt oversize, coupe carrée, en coton doux de très bonne qualité. Un essentiel simple, confortable et intemporel.',
    price: tshirtPrice,
    originalPrice: 10000,
    badge: tshirtBadge,
    status: 'available',
    mainImage: '/images/products/tshirt-blanc.png',
    gallery: [
      '/images/products/blanc2.jpeg',
      '/images/products/blanc3.jpeg',
      '/images/products/blanc4.jpeg',
      '/images/products/blanc5.jpeg',
      '/images/products/blanc7.jpeg',
    ],
    colors: [{ name: 'Blanc', value: 'white', hex: '#f5f1ea' }],
    designColors: [
      { name: 'Noir', value: 'black', hex: '#1d1d1f' },
      { name: 'Bleu ciel', value: 'skyblue', hex: '#7cc7ff' },
      { name: 'Rose', value: 'pink', hex: '#f4b0c4' },
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
  },
  {
    id: 'onction-noir',
    name: 'Onction Noir',
    description:
      'Un tee-shirt oversize, coupe carrée, en coton doux de très bonne qualité. Un essentiel simple, confortable et intemporel.',
    price: tshirtPrice,
    originalPrice: 10000,
    badge: tshirtBadge,
    status: 'available',
    mainImage: '/images/products/tshirt-noir.png',
    gallery: [
      '/images/products/noir1.jpeg',
      '/images/products/noir2.jpeg',
      '/images/products/noir3.jpeg',
      '/images/products/noir4.jpeg',
      '/images/products/noir5.jpeg',
      '/images/products/noir6.jpeg',
    ],
    colors: [{ name: 'Noir', value: 'black', hex: '#1d1d1f' }],
    designColors: [
      { name: 'Blanc', value: 'white', hex: '#f5f1ea' },
      { name: 'Rouge bordeaux', value: 'burgundy', hex: '#7a1f2a' },
      { name: 'Gris', value: 'gray', hex: '#a0a0a0' },
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
  },
]

export function getCatalogProducts(): Product[] {
  if (typeof window === 'undefined') {
    return defaultProducts
  }

  try {
    const raw = localStorage.getItem('3e-studio-products')
    if (!raw) {
      localStorage.setItem('3e-studio-products', JSON.stringify(defaultProducts))
      return defaultProducts
    }

    const parsed = JSON.parse(raw) as Product[]
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem('3e-studio-products', JSON.stringify(defaultProducts))
      return defaultProducts
    }

    const canonicalIds = new Set(defaultProducts.map((product) => product.id))
    const hasCanonicalProducts = parsed.every((product) => canonicalIds.has(product.id))

    if (!hasCanonicalProducts) {
      localStorage.setItem('3e-studio-products', JSON.stringify(defaultProducts))
      return defaultProducts
    }

    return parsed.map((product) => {
      const canonical = defaultProducts.find((item) => item.id === product.id)
      if (!canonical) {
        return product
      }

      return {
        ...canonical,
        ...product,
        id: canonical.id,
        name: canonical.name,
        description: canonical.description,
        price: canonical.price,
        originalPrice: canonical.originalPrice,
        badge: canonical.badge,
        status: canonical.status,
        mainImage: canonical.mainImage,
        gallery: canonical.gallery,
        colors: canonical.colors,
        designColors: canonical.designColors,
        sizes: canonical.sizes,
      }
    })
  } catch {
    localStorage.setItem('3e-studio-products', JSON.stringify(defaultProducts))
    return defaultProducts
  }
}

export function saveCatalogProducts(products: Product[]) {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.setItem('3e-studio-products', JSON.stringify(products))
  window.dispatchEvent(new CustomEvent('catalog:updated'))
}

export function findProductById(productId: string | undefined): Product | undefined {
  return getCatalogProducts().find((product) => product.id === productId)
}

export const products = getCatalogProducts()
export const featuredProducts = getCatalogProducts().slice(0, 2)
